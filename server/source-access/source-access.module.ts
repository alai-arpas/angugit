import { Module } from '@nestjs/common';
import { ReadSourceFileUseCase } from './application/read-source-file.use-case';
import {
  LOCAL_SOURCE_FILE_READER,
  REMOTE_SOURCE_FILE_READER,
} from './application/source-file-reader.port';
import { FsConfinedFileReaderAdapter } from './infrastructure/fs-confined-file-reader.adapter';
import { GitHubRawFileReaderAdapter } from './infrastructure/github-raw-file-reader.adapter';
import { SourceFilesController } from './presentation/source-files.controller';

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
