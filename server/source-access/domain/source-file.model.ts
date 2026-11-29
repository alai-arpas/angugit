/**
 * @file Modelli e funzioni pure del Bounded Context `Source Access`.
 * @boundedContext Source Access
 * @layer Domain (TypeScript puro)
 */

/** Documento sorgente restituito al Source Code Drawer del frontend Angular. */
export interface SourceFileDocument {
  path: string;
  fileName: string;
  extension: string;
  language: string;
  sizeBytes: number;
  lineCount: number;
  content: string;
  githubUrl?: string;
}

/** Codici di errore semantici di dominio mappati poi in HTTP status da {@link SourceFilesController}. */
export type SourceAccessErrorCode =
  | 'INVALID_PATH'
  | 'FORBIDDEN_PATH'
  | 'DISALLOWED_EXTENSION'
  | 'NOT_FOUND'
  | 'FILE_TOO_LARGE'
  | 'UPSTREAM_ERROR';

/** Esito negativo tipizzato per l'accesso a un file sorgente. */
export interface SourceAccessError {
  ok: false;
  code: SourceAccessErrorCode;
  message: string;
}

/** Esito positivo contenente il {@link SourceFileDocument} pronto per l'highlighting. */
export interface SourceAccessSuccess {
  ok: true;
  document: SourceFileDocument;
}

/** Discriminated union restituita da {@link ReadSourceFileUseCase}. */
export type SourceAccessResult = SourceAccessSuccess | SourceAccessError;

const EXTENSION_TO_LANGUAGE: Readonly<Record<string, string>> = {
  '.ts': 'typescript',
  '.html': 'xml',
  '.css': 'css',
  '.scss': 'scss',
  '.json': 'json',
  '.md': 'markdown',
};

/**
 * Mappa l'estensione del file al nome del linguaggio riconosciuto da `highlight.js`.
 *
 * @param extension Estensione con punto iniziale (es. `.ts`, `.html`).
 */
export function resolveLanguageFromExtension(extension: string): string {
  return EXTENSION_TO_LANGUAGE[extension.toLowerCase()] ?? 'plaintext';
}

/** Conta le righe di un file testuale gestendo sia `\n` sia `\r\n`. */
export function countLines(content: string): number {
  if (content.length === 0) return 0;
  return content.split(/\r?\n/).length;
}
