import { Controller, Get, Inject, Param } from '@nestjs/common';
import { DocsService, StudyDocDetailDto, StudyDocSummaryDto } from './docs.service';

@Controller('api/docs')
export class DocsController {
  constructor(@Inject(DocsService) private readonly docsService: DocsService) {}

  @Get()
  listDocs(): StudyDocSummaryDto[] {
    return this.docsService.listDocs();
  }

  @Get(':slug')
  getDoc(@Param('slug') slug: string): StudyDocDetailDto {
    return this.docsService.getDocBySlug(slug);
  }
}
