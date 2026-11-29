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

export type SourceAccessErrorCode =
  | 'INVALID_PATH'
  | 'FORBIDDEN_PATH'
  | 'DISALLOWED_EXTENSION'
  | 'NOT_FOUND'
  | 'FILE_TOO_LARGE'
  | 'UPSTREAM_ERROR';

export interface SourceAccessError {
  ok: false;
  code: SourceAccessErrorCode;
  message: string;
}

export interface SourceAccessSuccess {
  ok: true;
  document: SourceFileDocument;
}

export type SourceAccessResult = SourceAccessSuccess | SourceAccessError;

const EXTENSION_TO_LANGUAGE: Readonly<Record<string, string>> = {
  '.ts': 'typescript',
  '.html': 'xml',
  '.css': 'css',
  '.scss': 'scss',
  '.json': 'json',
  '.md': 'markdown',
};

export function resolveLanguageFromExtension(extension: string): string {
  return EXTENSION_TO_LANGUAGE[extension.toLowerCase()] ?? 'plaintext';
}

export function countLines(content: string): number {
  if (content.length === 0) return 0;
  return content.split(/\r?\n/).length;
}
