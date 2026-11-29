/**
 * @file Port di lettura dei file sorgente (locale confinato e remoto GitHub).
 * @boundedContext Source Access
 * @layer Application (Port / Inversione delle Dipendenze)
 */
import { SourceAccessErrorCode } from '../domain/source-file.model';

/** Contenuto grezzo restituito da un adapter di lettura file prima dell'arricchimento di dominio. */
export interface RawFileReadSuccess {
  ok: true;
  normalizedRelativePath: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  content: string;
  githubUrl?: string;
}

/** Esito negativo tipizzato restituito da un adapter di lettura file. */
export interface RawFileReadError {
  ok: false;
  code: SourceAccessErrorCode;
  message: string;
}

/** Risultato discriminato comune agli adapter di lettura locale e remota. */
export type RawFileReadResult = RawFileReadSuccess | RawFileReadError;

/** Contratto astratto per la lettura di file locali confinati (es. `docs/study/`). */
export interface LocalSourceFileReaderPort {
  readLocalFile(rawPath: string): Promise<RawFileReadResult>;
}

/** Contratto astratto per la lettura di file remoti in sola lettura (es. `code-snapshots/` su GitHub). */
export interface RemoteSourceFileReaderPort {
  readRemoteFile(normalizedRelativePath: string): Promise<RawFileReadResult>;
}

/** Token DI univoco (`Symbol`) per iniettare {@link LocalSourceFileReaderPort}. */
export const LOCAL_SOURCE_FILE_READER = Symbol('LOCAL_SOURCE_FILE_READER');
/** Token DI univoco (`Symbol`) per iniettare {@link RemoteSourceFileReaderPort}. */
export const REMOTE_SOURCE_FILE_READER = Symbol('REMOTE_SOURCE_FILE_READER');
