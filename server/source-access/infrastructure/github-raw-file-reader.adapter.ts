/**
 * @file Adapter HTTPS per leggere in sola lettura i sorgenti di `code-snapshots/` da GitHub.
 * @boundedContext Source Access
 * @layer Infrastructure (Adapter per {@link RemoteSourceFileReaderPort})
 *
 * Applica cache FIFO limitata a 200 file in memoria, `redirect: 'error'`, timeout di 10s
 * e controllo doppio sulla dimensione massima (`Content-Length` + `byteLength <= 512 KB`).
 */
import { Injectable } from '@nestjs/common';
import { MAX_FILE_SIZE_BYTES } from '../../shared/domain/safe-repo-path.policy';
import {
  RawFileReadResult,
  RawFileReadSuccess,
  RemoteSourceFileReaderPort,
} from '../application/source-file-reader.port';
import { buildSafeRawGitHubUrl } from '../domain/remote-source-url.policy';

const MAX_FILE_CACHE_ENTRIES = 200;
const FETCH_TIMEOUT_MS = 10_000;

/** Implementazione `raw.githubusercontent.com` di {@link RemoteSourceFileReaderPort}. */
@Injectable()
export class GitHubRawFileReaderAdapter implements RemoteSourceFileReaderPort {
  private readonly fileCache = new Map<string, RawFileReadSuccess>();

  /**
   * Scarica il sorgente dal repository ufficiale usando {@link buildSafeRawGitHubUrl},
   * restituendolo dalla cache in memoria se già caricato in precedenza.
   */
  async readRemoteFile(normalizedRelativePath: string): Promise<RawFileReadResult> {
    const safeUrl = buildSafeRawGitHubUrl(normalizedRelativePath);
    if (!safeUrl.ok) {
      return safeUrl;
    }

    const cached = this.fileCache.get(safeUrl.normalizedRelativePath);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(safeUrl.rawUrl, {
        method: 'GET',
        redirect: 'error',
        headers: {
          'User-Agent': 'angular-learning-hub',
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (response.status === 404) {
        return {
          ok: false,
          code: 'NOT_FOUND',
          message: 'File non trovato nel repository originale su GitHub.',
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          code: 'UPSTREAM_ERROR',
          message: `Errore durante il recupero da GitHub (HTTP ${response.status}).`,
        };
      }

      const contentLengthHeader = response.headers.get('content-length');
      if (contentLengthHeader) {
        const declaredSize = Number.parseInt(contentLengthHeader, 10);
        if (!Number.isNaN(declaredSize) && declaredSize > MAX_FILE_SIZE_BYTES) {
          return {
            ok: false,
            code: 'FILE_TOO_LARGE',
            message: 'Il file supera il limite massimo di lettura consentito.',
          };
        }
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
        return {
          ok: false,
          code: 'FILE_TOO_LARGE',
          message: 'Il file supera il limite massimo di lettura consentito.',
        };
      }

      const entry: RawFileReadSuccess = {
        ok: true,
        normalizedRelativePath: safeUrl.normalizedRelativePath,
        fileName: safeUrl.fileName,
        extension: safeUrl.extension,
        sizeBytes: buffer.byteLength,
        content: buffer.toString('utf8'),
        githubUrl: safeUrl.githubUrl,
      };

      if (this.fileCache.size >= MAX_FILE_CACHE_ENTRIES) {
        const oldestKey = this.fileCache.keys().next().value;
        if (oldestKey) {
          this.fileCache.delete(oldestKey);
        }
      }
      this.fileCache.set(safeUrl.normalizedRelativePath, entry);

      return entry;
    } catch {
      return {
        ok: false,
        code: 'UPSTREAM_ERROR',
        message: 'Impossibile raggiungere il repository originale su GitHub in questo momento.',
      };
    }
  }
}
