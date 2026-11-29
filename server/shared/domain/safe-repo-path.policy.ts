/**
 * @file Policy pura di validazione dei percorsi nel repository.
 * @boundedContext Shared Kernel
 * @layer Domain (TypeScript puro, zero I/O e zero dipendenze framework)
 *
 * Definisce le allowlist condivise tra i contesti `Catalog` e `Source Access`
 * per impedire path traversal, lettura di segreti e file con estensioni non consentite.
 */

/** Directory radice esposte in sola lettura dal backend. */
export const ALLOWED_ROOT_DIRS = ['code-snapshots', 'docs/study', 'server', 'data/catalog'] as const;
/** Tipo unione delle directory radice consentite. */
export type AllowedRootDir = (typeof ALLOWED_ROOT_DIRS)[number];

/** Estensioni testuali consentite sia nell'indicizzazione del catalogo sia nella lettura file. */
export const ALLOWED_EXTENSIONS = new Set(['.ts', '.html', '.css', '.scss', '.json', '.md']);
/** Limite massimo di dimensione (512 KB) per la lettura di un singolo file sorgente. */
export const MAX_FILE_SIZE_BYTES = 512 * 1024;

/** Pattern di segmenti sempre bloccati (file nascosti, dipendenze, segreti e chiavi private). */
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

/** Codici di errore di dominio restituiti dalla policy sui percorsi. */
export type PathPolicyErrorCode =
  | 'INVALID_PATH'
  | 'FORBIDDEN_PATH'
  | 'DISALLOWED_EXTENSION'
  | 'NOT_FOUND'
  | 'FILE_TOO_LARGE';

/** Esito negativo tipizzato della validazione di un percorso. */
export interface PathPolicyError {
  ok: false;
  code: PathPolicyErrorCode;
  message: string;
}

/** Value Object che rappresenta un percorso normalizzato e conforme alle allowlist di sicurezza. */
export interface SafeRepoPath {
  ok: true;
  normalizedRelativePath: string;
  matchedRoot: AllowedRootDir;
  fileName: string;
  extension: string;
}

/** Risultato discriminato della validazione di un percorso (`SafeRepoPath | PathPolicyError`). */
export type PathPolicyResult = SafeRepoPath | PathPolicyError;

/**
 * Estrae l'estensione POSIX in minuscolo da un nome file (es. `app.component.ts` -> `.ts`).
 *
 * @param fileName Nome del file senza separatori di directory.
 * @returns Estensione con punto iniziale oppure stringa vuota se assente o file nascosto.
 */
export function extractPosixExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx <= 0) return '';
  return fileName.slice(dotIdx).toLowerCase();
}

/**
 * Decodifica, normalizza e controlla un percorso relativo grezzo contro traversal e segmenti vietati.
 *
 * @param rawPath Percorso grezzo ricevuto da query string o metadati.
 * @returns Percorso POSIX normalizzato senza `/` iniziale oppure `null` se non valido o vietato.
 */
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

/**
 * Valida un percorso grezzo applicando normalizzazione, allowlist delle radici
 * (`code-snapshots/`, `docs/study/`) e allowlist delle estensioni testuali.
 *
 * @param rawPath Percorso da verificare.
 * @returns {@link SafeRepoPath} se valido, altrimenti {@link PathPolicyError} con codice semantico.
 */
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
      message:
        'Accesso consentito solo ai file dentro code-snapshots/, docs/study/, server/ e data/catalog/.',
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
