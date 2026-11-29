import { Module } from '@nestjs/common';
import { GetStudyDocBySlugUseCase } from './application/get-study-doc-by-slug.use-case';
import { ListStudyDocsUseCase } from './application/list-study-docs.use-case';
import { STUDY_DOC_REPOSITORY } from './application/study-doc-repository.port';
import { FsStudyDocRepositoryAdapter } from './infrastructure/fs-study-doc-repository.adapter';
import { StudyDocsController } from './presentation/study-docs.controller';

@Module({
  controllers: [StudyDocsController],
  providers: [
    ListStudyDocsUseCase,
    GetStudyDocBySlugUseCase,
    {
      provide: STUDY_DOC_REPOSITORY,
      useClass: FsStudyDocRepositoryAdapter,
    },
  ],
})
export class StudyDocsModule {}
