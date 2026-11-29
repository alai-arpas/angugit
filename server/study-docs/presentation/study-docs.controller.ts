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

@Controller('api/docs')
export class StudyDocsController {
  constructor(
    @Inject(ListStudyDocsUseCase)
    private readonly listStudyDocsUseCase: ListStudyDocsUseCase,
    @Inject(GetStudyDocBySlugUseCase)
    private readonly getStudyDocBySlugUseCase: GetStudyDocBySlugUseCase
  ) {}

  @Get()
  async listDocs(): Promise<StudyDocSummary[]> {
    return this.listStudyDocsUseCase.execute();
  }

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
