/**
 * @file Controller HTTP del Bounded Context `Study Docs`.
 * @boundedContext Study Docs
 * @layer Presentation (Controller NestJS sottile)
 *
 * Traduce i codici di errore di dominio (`INVALID_SLUG` -> 400, `NOT_FOUND` -> 404)
 * in eccezioni HTTP NestJS senza contenere logica di parsing o I/O.
 */
import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { GetStudyDocBySlugUseCase } from '../application/get-study-doc-by-slug.use-case';
import { ListStudyDocsUseCase } from '../application/list-study-docs.use-case';
import { StudyDocDetail, StudyDocSummary } from '../domain/study-doc.model';

/** Espone gli endpoint REST `GET /api/docs` e `GET /api/docs/:slug`. */
@Controller('api/docs')
export class StudyDocsController {
  constructor(
    @Inject(ListStudyDocsUseCase)
    private readonly listStudyDocsUseCase: ListStudyDocsUseCase,
    @Inject(GetStudyDocBySlugUseCase)
    private readonly getStudyDocBySlugUseCase: GetStudyDocBySlugUseCase
  ) {}

  /** Restituisce l'elenco ordinato dei sommari di tutte le schede di studio. */
  @Get()
  async listDocs(): Promise<StudyDocSummary[]> {
    return this.listStudyDocsUseCase.execute();
  }

  /** Restituisce il contenuto Markdown e i metadati della scheda identificata da `:slug`. */
  @Get(':slug')
  async getDoc(@Param('slug') slug: string): Promise<StudyDocDetail> {
    const result = await this.getStudyDocBySlugUseCase.execute(slug);
    if (!result.ok) {
      if (result.code === 'INVALID_SLUG') {
        throw new BadRequestException(result.message);
      }
      throw new NotFoundException(result.message);
    }
    return result.doc;
  }
}
