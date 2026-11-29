/**
 * @file Modulo NestJS del Bounded Context `Source Access`.
 * @boundedContext Source Access
 * @layer Module / Dependency Injection Wiring
 *
 * Collega le due Port di lettura in sola lettura ai rispettivi Adapter:
 * - {@link LOCAL_SOURCE_FILE_READER} -> {@link FsConfinedFileReaderAdapter} (`docs/study/`)
 * - {@link REMOTE_SOURCE_FILE_READER} -> {@link GitHubRawFileReaderAdapter} (`code-snapshots/` su GitHub)
 */
import { Module } from '@nestjs/common';
import { ReadSourceFileUseCase } from './application/read-source-file.use-case';
import {
  LOCAL_SOURCE_FILE_READER,
  REMOTE_SOURCE_FILE_READER,
} from './application/source-file-reader.port';
import { FsConfinedFileReaderAdapter } from './infrastructure/fs-confined-file-reader.adapter';
import { GitHubRawFileReaderAdapter } from './infrastructure/github-raw-file-reader.adapter';
import { SourceFilesController } from './presentation/source-files.controller';

/** Modulo del contesto `Source Access` che espone `GET /api/files?path=...`. */
@Module({
  controllers: [SourceFilesController],
  providers: [
    ReadSourceFileUseCase,
    {
      provide: LOCAL_SOURCE_FILE_READER,
      useClass: FsConfinedFileReaderAdapter,
    },
    {
      provide: REMOTE_SOURCE_FILE_READER,
      useClass: GitHubRawFileReaderAdapter,
    },
  ],
})
export class SourceAccessModule {}
