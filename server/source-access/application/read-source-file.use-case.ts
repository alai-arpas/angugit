/**
 * @file Use Case applicativo per leggere in sola lettura un file del corso o una scheda locale.
 * @boundedContext Source Access
 * @layer Application (Use Case)
 *
 * Applica prima la policy condivisa {@link validateSafePathPolicy}, poi smista:
 * - `code-snapshots/*` -> {@link REMOTE_SOURCE_FILE_READER} (`raw.githubusercontent.com`)
 * - `docs/study/*` -> {@link LOCAL_SOURCE_FILE_READER} (filesystem locale confinato)
 */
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

/** Orchestra validazione percorso, lettura locale/remota e calcolo metadati (`language`, `lineCount`). */
@Injectable()
export class ReadSourceFileUseCase {
  constructor(
    @Inject(LOCAL_SOURCE_FILE_READER)
    private readonly localReader: LocalSourceFileReaderPort,
    @Inject(REMOTE_SOURCE_FILE_READER)
    private readonly remoteReader: RemoteSourceFileReaderPort
  ) {}

  /**
   * Esegue la lettura protetta del file richiesto.
   *
   * @param rawPath Percorso relativo ricevuto dal parametro query `path`.
   * @returns {@link SourceAccessResult} con documento pronto per la UI o codice di errore di dominio.
   */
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
