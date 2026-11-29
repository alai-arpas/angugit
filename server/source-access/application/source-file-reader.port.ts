import { SourceAccessErrorCode } from '../domain/source-file.model';

export interface RawFileReadSuccess {
  ok: true;
  normalizedRelativePath: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  content: string;
  githubUrl?: string;
}

export interface RawFileReadError {
  ok: false;
  code: SourceAccessErrorCode;
  message: string;
}

export type RawFileReadResult = RawFileReadSuccess | RawFileReadError;

export interface LocalSourceFileReaderPort {
  readLocalFile(rawPath: string): Promise<RawFileReadResult>;
}

export interface RemoteSourceFileReaderPort {
  readRemoteFile(normalizedRelativePath: string): Promise<RawFileReadResult>;
}

export const LOCAL_SOURCE_FILE_READER = Symbol('LOCAL_SOURCE_FILE_READER');
export const REMOTE_SOURCE_FILE_READER = Symbol('REMOTE_SOURCE_FILE_READER');
