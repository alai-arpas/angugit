import { validateSafePathPolicy } from '../../shared/domain/safe-repo-path.policy';

export const UPSTREAM_REPO_OWNER = 'alai-arpas';
export const UPSTREAM_REPO_NAME = 'angular-complete-guide-course-resources';
export const UPSTREAM_REPO_BRANCH = 'main';
export const UPSTREAM_REPO_URL = `https://github.com/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}`;
export const GITHUB_API_ORIGIN = 'https://api.github.com';
export const GITHUB_RAW_ORIGIN = 'https://raw.githubusercontent.com';

export interface SafeRemoteGitHubUrlSuccess {
  ok: true;
  rawUrl: string;
  githubUrl: string;
  normalizedRelativePath: string;
  fileName: string;
  extension: string;
}

export interface SafeRemoteGitHubUrlError {
  ok: false;
  code: 'FORBIDDEN_PATH' | 'DISALLOWED_EXTENSION';
  message: string;
}

export type SafeRemoteGitHubUrlResult = SafeRemoteGitHubUrlSuccess | SafeRemoteGitHubUrlError;

export function buildSafeRawGitHubUrl(rawPath: string): SafeRemoteGitHubUrlResult {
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
    rawUrl: rawUrl.toString(),
    githubUrl: blobUrl.toString(),
    normalizedRelativePath: policy.normalizedRelativePath,
    fileName: policy.fileName,
    extension: policy.extension,
  };
}
