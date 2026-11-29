/**
 * @file Policy pura per costruire URL sicuri verso il repository GitHub originale del corso.
 * @boundedContext Source Access
 * @layer Domain (TypeScript puro, zero I/O)
 *
 * Vincola tutte le richieste remote al solo repository ufficiale (`alai-arpas/angular-complete-guide-course-resources`,
 * branch `main`) e al solo prefisso `code-snapshots/`, impedendo deviazioni verso host arbitrari.
 */
import { validateSafePathPolicy } from '../../shared/domain/safe-repo-path.policy';

/** Proprietario del repository GitHub originale del corso. */
export const UPSTREAM_REPO_OWNER = 'alai-arpas';
/** Nome del repository GitHub originale del corso. */
export const UPSTREAM_REPO_NAME = 'angular-complete-guide-course-resources';
/** Branch di riferimento usato per catalogo e lettura sorgenti. */
export const UPSTREAM_REPO_BRANCH = 'main';
/** URL HTTPS canonico del repository upstream su GitHub. */
export const UPSTREAM_REPO_URL = `https://github.com/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}`;
/** Origine fissa per le chiamate REST alla GitHub API (albero e commit). */
export const GITHUB_API_ORIGIN = 'https://api.github.com';
/** Origine fissa per il download testuale dei sorgenti raw da GitHub. */
export const GITHUB_RAW_ORIGIN = 'https://raw.githubusercontent.com';

/** Esito positivo con URL `raw` (download) e URL `blob` (apertura nel browser). */
export interface SafeRemoteGitHubUrlSuccess {
  ok: true;
  rawUrl: string;
  githubUrl: string;
  normalizedRelativePath: string;
  fileName: string;
  extension: string;
}

/** Esito negativo quando il percorso viola l'allowlist o esce da `code-snapshots/`. */
export interface SafeRemoteGitHubUrlError {
  ok: false;
  code: 'FORBIDDEN_PATH' | 'DISALLOWED_EXTENSION';
  message: string;
}

/** Discriminated union prodotta da {@link buildSafeRawGitHubUrl}. */
export type SafeRemoteGitHubUrlResult = SafeRemoteGitHubUrlSuccess | SafeRemoteGitHubUrlError;

/**
 * Valida un percorso di `code-snapshots/` e costruisce gli URL HTTPS codificati
 * verso `raw.githubusercontent.com` e `github.com/.../blob/main/...`.
 *
 * @param rawPath Percorso relativo del file nel repository upstream.
 */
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
