import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import {
  LocalSourceFileReaderPort,
  RawFileReadResult,
} from '../application/source-file-reader.port';
import { resolveSafeLocalFilePath } from './local-path-confinement';

@Injectable()
export class FsConfinedFileReaderAdapter implements LocalSourceFileReaderPort {
  private readonly repoRoot = process.cwd();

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
