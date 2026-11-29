import * as fs from 'node:fs';
import * as path from 'node:path';

export const ALLOWED_ROOT_DIRS = ['code-snapshots', 'docs/study'] as const;
export const ALLOWED_EXTENSIONS = new Set(['.ts', '.html', '.css', '.scss', '.json', '.md']);
export const MAX_FILE_SIZE_BYTES = 512 * 1024;

const BLOCKED_SEGMENT_PATTERNS = [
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

export interface ConfinementSuccess {
  ok: true;
  canonicalPath: string;
  normalizedRelativePath: string;
  extension: string;
  sizeBytes: number;
}

export interface ConfinementError {
  ok: false;
  code: 'INVALID_PATH' | 'FORBIDDEN_PATH' | 'DISALLOWED_EXTENSION' | 'NOT_FOUND' | 'FILE_TOO_LARGE';
  message: string;
}

export type ConfinementResult = ConfinementSuccess | ConfinementError;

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

export interface PathPolicySuccess {
  ok: true;
  normalizedRelativePath: string;
  matchedRoot: (typeof ALLOWED_ROOT_DIRS)[number];
  extension: string;
}

export type PathPolicyResult = PathPolicySuccess | ConfinementError;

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

  const ext = path.extname(normalized).toLowerCase();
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
    extension: ext,
  };
}

export function resolveSafeRepoPath(repoRoot: string, rawPath: string): ConfinementResult {
  const policy = validateSafePathPolicy(rawPath);
  if (!policy.ok) {
    return policy;
  }

  const { normalizedRelativePath: normalized, matchedRoot, extension: ext } = policy;

  const realRepoRoot = fs.realpathSync(repoRoot);
  const allowedDirCandidate = path.resolve(realRepoRoot, matchedRoot);
  if (!fs.existsSync(allowedDirCandidate)) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'Directory sorgente non trovata nel repository.',
    };
  }
  const realAllowedRoot = fs.realpathSync(allowedDirCandidate);
  if (
    realAllowedRoot !== realRepoRoot &&
    !realAllowedRoot.startsWith(realRepoRoot + path.sep)
  ) {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Radice consentita fuori dal perimetro del repository.',
    };
  }

  const candidatePath = path.resolve(realRepoRoot, normalized);
  if (!candidatePath.startsWith(realAllowedRoot + path.sep)) {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Tentativo di path traversal rilevato.',
    };
  }

  if (!fs.existsSync(candidatePath)) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'File non trovato.',
    };
  }

  let realTarget: string;
  let stats: fs.Stats;
  try {
    realTarget = fs.realpathSync(candidatePath);
    stats = fs.statSync(realTarget);
  } catch {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'Impossibile accedere al file richiesto.',
    };
  }

  if (!realTarget.startsWith(realAllowedRoot + path.sep)) {
    return {
      ok: false,
      code: 'FORBIDDEN_PATH',
      message: 'Symlink o percorso canonico fuori dalla directory consentita.',
    };
  }

  if (!stats.isFile()) {
    return {
      ok: false,
      code: 'INVALID_PATH',
      message: 'Il percorso indicato non è un file regolare.',
    };
  }

  if (stats.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      code: 'FILE_TOO_LARGE',
      message: 'Il file supera il limite massimo di lettura consentito.',
    };
  }

  return {
    ok: true,
    canonicalPath: realTarget,
    normalizedRelativePath: normalized,
    extension: ext,
    sizeBytes: stats.size,
  };
}
