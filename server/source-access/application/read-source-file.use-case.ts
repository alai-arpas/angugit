import { Inject, Injectable } from '@nestjs/common';
import { validateSafePathPolicy } from '../../shared/domain/safe-repo-path.policy';
import {
  countLines,
  resolveLanguageFromExtension,
  SourceAccessResult,
} from '../domain/source-file.model';
import {
  LOCAL_SOURCE_FILE_READER,
  LocalSourceFileReaderPort,
  REMOTE_SOURCE_FILE_READER,
  RemoteSourceFileReaderPort,
} from './source-file-reader.port';

@Injectable()
export class ReadSourceFileUseCase {
  constructor(
    @Inject(LOCAL_SOURCE_FILE_READER)
    private readonly localReader: LocalSourceFileReaderPort,
    @Inject(REMOTE_SOURCE_FILE_READER)
    private readonly remoteReader: RemoteSourceFileReaderPort
  ) {}

  async execute(rawPath?: string): Promise<SourceAccessResult> {
    if (!rawPath || !rawPath.trim()) {
      return {
        ok: false,
        code: 'INVALID_PATH',
        message: 'Parametro query "path" obbligatorio.',
      };
    }

    const policy = validateSafePathPolicy(rawPath);
    if (!policy.ok) {
      return policy;
    }

    const readResult =
      policy.matchedRoot === 'code-snapshots'
        ? await this.remoteReader.readRemoteFile(policy.normalizedRelativePath)
        : await this.localReader.readLocalFile(policy.normalizedRelativePath);

    if (!readResult.ok) {
      return readResult;
    }

    return {
      ok: true,
      document: {
        path: readResult.normalizedRelativePath,
        fileName: readResult.fileName,
        extension: readResult.extension,
        language: resolveLanguageFromExtension(readResult.extension),
        sizeBytes: readResult.sizeBytes,
        lineCount: countLines(readResult.content),
        content: readResult.content,
        githubUrl: readResult.githubUrl,
      },
    };
  }
}
