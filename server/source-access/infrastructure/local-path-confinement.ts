/**
 * @file Helper di infrastruttura per il confinamento dei percorsi sul filesystem locale.
 * @boundedContext Source Access (riutilizzato anche dall'adapter di `Study Docs`)
 * @layer Infrastructure
 *
 * Combina la policy pura {@link validateSafePathPolicy} con `fs.realpathSync` e `fs.statSync`
 * per bloccare path traversal, symlink che escono dalla radice consentita, directory non regolari
 * e file oltre `MAX_FILE_SIZE_BYTES`.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  MAX_FILE_SIZE_BYTES,
  PathPolicyError,
  validateSafePathPolicy,
} from '../../shared/domain/safe-repo-path.policy';

/** Percorso canonico verificato su disco e pronto per la lettura sicura. */
export interface LocalConfinementSuccess {
  ok: true;
  canonicalPath: string;
  normalizedRelativePath: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
}

/** Risultato discriminato della risoluzione confinata su disco. */
export type LocalConfinementResult = LocalConfinementSuccess | PathPolicyError;

/**
 * Risolve un percorso relativo dentro `repoRoot` verificando che il percorso canonico reale
 * resti strettamente all'interno della directory consentita (`docs/study/`).
 *
 * @param repoRoot Directory radice del progetto (`process.cwd()`).
 * @param rawPath Percorso relativo da risolvere e confinare.
 */
export function resolveSafeLocalFilePath(
  repoRoot: string,
  rawPath: string
): LocalConfinementResult {
  const policy = validateSafePathPolicy(rawPath);
  if (!policy.ok) {
    return policy;
  }

  const { normalizedRelativePath, matchedRoot, fileName, extension } = policy;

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

  const candidatePath = path.resolve(realRepoRoot, normalizedRelativePath);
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
    normalizedRelativePath,
    fileName,
    extension,
    sizeBytes: stats.size,
  };
}
