import { Injectable } from '@nestjs/common';
import {
  MAX_FILE_SIZE_BYTES,
  validateSafePathPolicy,
} from '../security/file-confinement.guard';

export const UPSTREAM_REPO_OWNER = 'alai-arpas';
export const UPSTREAM_REPO_NAME = 'angular-complete-guide-course-resources';
export const UPSTREAM_REPO_BRANCH = 'main';
export const UPSTREAM_REPO_URL = `https://github.com/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}`;
export const UPSTREAM_REPO_TREE_URL = `${UPSTREAM_REPO_URL}/tree/${UPSTREAM_REPO_BRANCH}`;

const GITHUB_API_ORIGIN = 'https://api.github.com';
const GITHUB_RAW_ORIGIN = 'https://raw.githubusercontent.com';
const TREE_CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_FILE_CACHE_ENTRIES = 200;
const FETCH_TIMEOUT_MS = 10_000;

export interface GitHubTreeItem {
  path: string;
  type: 'blob' | 'tree' | string;
  size?: number;
}

export interface RemoteFileFetchSuccess {
  ok: true;
  normalizedRelativePath: string;
  extension: string;
  sizeBytes: number;
  content: string;
  githubUrl: string;
}

export interface RemoteFileFetchError {
  ok: false;
  code: 'FORBIDDEN_PATH' | 'DISALLOWED_EXTENSION' | 'NOT_FOUND' | 'FILE_TOO_LARGE' | 'UPSTREAM_ERROR';
  message: string;
}

export type RemoteFileFetchResult = RemoteFileFetchSuccess | RemoteFileFetchError;

export function buildSafeRawGitHubUrl(rawPath: string): {
  ok: true;
  url: string;
  githubUrl: string;
  normalizedRelativePath: string;
  extension: string;
} | {
  ok: false;
  code: 'FORBIDDEN_PATH' | 'DISALLOWED_EXTENSION';
  message: string;
} {
  const policy = validateSafePathPolicy(rawPath);
  if (!policy.ok) {
    return {
      ok: false,
      code: policy.code === 'DISALLOWED_EXTENSION' ? 'DISALLOWED_EXTENSION' : 'FORBIDDEN_PATH',
      message: policy.message,
    };
  }

  if (policy.matchedRoot !== 'code-snapshots') {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'La lettura remota da GitHub è consentita solo per percorsi in code-snapshots/.',
    };
  }

  const encodedPath = policy.normalizedRelativePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const rawUrl = new URL(
    `/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}/${UPSTREAM_REPO_BRANCH}/${encodedPath}`,
    GITHUB_RAW_ORIGIN
  );
  if (rawUrl.origin !== GITHUB_RAW_ORIGIN || rawUrl.protocol !== 'https:') {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Origine remota non consentita.',
    };
  }

  const blobUrl = new URL(
    `/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}/blob/${UPSTREAM_REPO_BRANCH}/${encodedPath}`,
    'https://github.com'
  );

  return {
    ok: true,
    url: rawUrl.toString(),
    githubUrl: blobUrl.toString(),
    normalizedRelativePath: policy.normalizedRelativePath,
    extension: policy.extension,
  };
}

@Injectable()
export class GithubCourseSourceService {
  private cachedTree: { items: GitHubTreeItem[]; expiresAt: number } | null = null;
  private inflightTreePromise: Promise<GitHubTreeItem[]> | null = null;
  private readonly fileCache = new Map<string, RemoteFileFetchSuccess>();

  async fetchRepositoryTree(): Promise<GitHubTreeItem[]> {
    const now = Date.now();
    if (this.cachedTree && this.cachedTree.expiresAt > now) {
      return this.cachedTree.items;
    }

    if (this.inflightTreePromise) {
      return this.inflightTreePromise;
    }

    const apiUrl = new URL(
      `/repos/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}/git/trees/${UPSTREAM_REPO_BRANCH}?recursive=1`,
      GITHUB_API_ORIGIN
    );
    if (apiUrl.origin !== GITHUB_API_ORIGIN || apiUrl.protocol !== 'https:') {
      throw new Error('Origine API GitHub non valida.');
    }

    this.inflightTreePromise = (async () => {
      try {
        const response = await fetch(apiUrl.toString(), {
          method: 'GET',
          redirect: 'error',
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'angular-learning-hub',
          },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });

        if (!response.ok) {
          throw new Error(`GitHub Trees API ha risposto con stato ${response.status}.`);
        }

        const payload = (await response.json()) as { tree?: GitHubTreeItem[] };
        const items = Array.isArray(payload.tree) ? payload.tree : [];
        this.cachedTree = {
          items,
          expiresAt: Date.now() + TREE_CACHE_TTL_MS,
        };
        return items;
      } catch (error) {
        if (this.cachedTree) {
          return this.cachedTree.items;
        }
        throw error;
      } finally {
        this.inflightTreePromise = null;
      }
    })();

    return this.inflightTreePromise;
  }

  async fetchRawSourceFile(rawPath: string): Promise<RemoteFileFetchResult> {
    const safeUrl = buildSafeRawGitHubUrl(rawPath);
    if (!safeUrl.ok) {
      return safeUrl;
    }

    const cached = this.fileCache.get(safeUrl.normalizedRelativePath);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(safeUrl.url, {
        method: 'GET',
        redirect: 'error',
        headers: {
          'User-Agent': 'angular-learning-hub',
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (response.status === 404) {
        return {
          ok: false,
          code: 'NOT_FOUND',
          message: 'File non trovato nel repository originale su GitHub.',
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          code: 'UPSTREAM_ERROR',
          message: `Errore durante il recupero da GitHub (HTTP ${response.status}).`,
        };
      }

      const contentLengthHeader = response.headers.get('content-length');
      if (contentLengthHeader) {
        const declaredSize = Number.parseInt(contentLengthHeader, 10);
        if (!Number.isNaN(declaredSize) && declaredSize > MAX_FILE_SIZE_BYTES) {
          return {
            ok: false,
            code: 'FILE_TOO_LARGE',
            message: 'Il file supera il limite massimo di lettura consentito.',
          };
        }
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
        return {
          ok: false,
          code: 'FILE_TOO_LARGE',
          message: 'Il file supera il limite massimo di lettura consentito.',
        };
      }

      const entry: RemoteFileFetchSuccess = {
        ok: true,
        normalizedRelativePath: safeUrl.normalizedRelativePath,
        extension: safeUrl.extension,
        sizeBytes: buffer.byteLength,
        content: buffer.toString('utf8'),
        githubUrl: safeUrl.githubUrl,
      };

      if (this.fileCache.size >= MAX_FILE_CACHE_ENTRIES) {
        const oldestKey = this.fileCache.keys().next().value;
        if (oldestKey) {
          this.fileCache.delete(oldestKey);
        }
      }
      this.fileCache.set(safeUrl.normalizedRelativePath, entry);

      return entry;
    } catch {
      return {
        ok: false,
        code: 'UPSTREAM_ERROR',
        message: 'Impossibile raggiungere il repository originale su GitHub in questo momento.',
      };
    }
  }
}
