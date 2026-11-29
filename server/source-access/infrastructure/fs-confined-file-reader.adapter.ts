/**
 * @file Adapter di infrastruttura per leggere file locali confinati in `docs/study/`.
 * @boundedContext Source Access
 * @layer Infrastructure (Adapter per {@link LocalSourceFileReaderPort})
 */
import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import {
  LocalSourceFileReaderPort,
  RawFileReadResult,
} from '../application/source-file-reader.port';
import { resolveSafeLocalFilePath } from './local-path-confinement';

/** Legge file locali in UTF-8 solo dopo aver superato {@link resolveSafeLocalFilePath}. */
@Injectable()
export class FsConfinedFileReaderAdapter implements LocalSourceFileReaderPort {
  private readonly repoRoot = process.cwd();

  /** Risolve, verifica il confinamento su disco e legge il contenuto testuale del file richiesto. */
  async readLocalFile(rawPath: string): Promise<RawFileReadResult> {
    const resolved = resolveSafeLocalFilePath(this.repoRoot, rawPath);
    if (!resolved.ok) {
      return resolved;
    }

    const content = await fs.readFile(resolved.canonicalPath, 'utf8');
    return {
      ok: true,
      normalizedRelativePath: resolved.normalizedRelativePath,
      fileName: resolved.fileName,
      extension: resolved.extension,
      sizeBytes: resolved.sizeBytes,
      content,
    };
  }
}
