/**
 * @file Modulo NestJS del Bounded Context `Study Docs`.
 * @boundedContext Study Docs
 * @layer Module / Dependency Injection Wiring
 *
 * Collega {@link STUDY_DOC_REPOSITORY} a {@link FsStudyDocRepositoryAdapter}
 * e registra gli Use Case di elenco e lettura per slug delle schede Markdown locali.
 */
import { Module } from '@nestjs/common';
import { GetStudyDocBySlugUseCase } from './application/get-study-doc-by-slug.use-case';
import { ListStudyDocsUseCase } from './application/list-study-docs.use-case';
import { STUDY_DOC_REPOSITORY } from './application/study-doc-repository.port';
import { FsStudyDocRepositoryAdapter } from './infrastructure/fs-study-doc-repository.adapter';
import { StudyDocsController } from './presentation/study-docs.controller';

/** Modulo del contesto `Study Docs` che espone `GET /api/docs` e `GET /api/docs/:slug`. */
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
