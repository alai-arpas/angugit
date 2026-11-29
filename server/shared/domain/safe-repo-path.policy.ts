export const ALLOWED_ROOT_DIRS = ['code-snapshots', 'docs/study'] as const;
export type AllowedRootDir = (typeof ALLOWED_ROOT_DIRS)[number];

export const ALLOWED_EXTENSIONS = new Set(['.ts', '.html', '.css', '.scss', '.json', '.md']);
export const MAX_FILE_SIZE_BYTES = 512 * 1024;

const BLOCKED_SEGMENT_PATTERNS: readonly RegExp[] = [
  /^\./,
  /^node_modules$/i,
  /^\.git$/i,
  /secret/i,
  /credential/i,
  /\.env/i,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /^id_rsa/i,
];

export type PathPolicyErrorCode =
  | 'INVALID_PATH'
  | 'FORBIDDEN_PATH'
  | 'DISALLOWED_EXTENSION'
  | 'NOT_FOUND'
  | 'FILE_TOO_LARGE';

export interface PathPolicyError {
  ok: false;
  code: PathPolicyErrorCode;
  message: string;
}

export interface SafeRepoPath {
  ok: true;
  normalizedRelativePath: string;
  matchedRoot: AllowedRootDir;
  fileName: string;
  extension: string;
}

export type PathPolicyResult = SafeRepoPath | PathPolicyError;

export function extractPosixExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx <= 0) return '';
  return fileName.slice(dotIdx).toLowerCase();
}

export function normalizeRequestPath(rawPath: string): string | null {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 500) return null;
  if (trimmed.includes('\0')) return null;

  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return null;
  }

  if (decoded.includes('\0') || decoded.includes('\\')) return null;
  if (decoded.startsWith('/') || /^[a-zA-Z]:/.test(decoded)) return null;

  const segments = decoded.split('/').filter((seg) => seg.length > 0);
  if (segments.length === 0) return null;

  for (const segment of segments) {
    if (segment === '.' || segment === '..') {
      return null;
    }
    for (const pattern of BLOCKED_SEGMENT_PATTERNS) {
      if (pattern.test(segment)) {
        return null;
      }
    }
  }

  return segments.join('/');
}

export function validateSafePathPolicy(rawPath: string): PathPolicyResult {
  const normalized = normalizeRequestPath(rawPath);
  if (!normalized) {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Percorso non valido o bloccato dalla guardia di sicurezza.',
    };
  }

  const matchedRoot = ALLOWED_ROOT_DIRS.find(
    (allowed) => normalized === allowed || normalized.startsWith(`${allowed}/`)
  );
  if (!matchedRoot) {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Accesso consentito solo ai file dentro code-snapshots/ e docs/study/.',
    };
  }

  const segments = normalized.split('/');
  const fileName = segments[segments.length - 1];
  const ext = extractPosixExtension(fileName);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      code: 'DISALLOWED_EXTENSION',
      message: `Estensione non consentita: ${ext || '(nessuna)'}.`,
    };
  }

  return {
    ok: true,
    normalizedRelativePath: normalized,
    matchedRoot,
    fileName,
    extension: ext,
  };
}
