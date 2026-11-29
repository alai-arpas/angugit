import { Controller, Get, Inject } from '@nestjs/common';
import { GetCourseCatalogUseCase } from '../application/get-course-catalog.use-case';
import { CourseCatalog } from '../domain/catalog.model';

@Controller('api/catalog')
export class CatalogController {
  constructor(
    @Inject(GetCourseCatalogUseCase)
    private readonly getCourseCatalogUseCase: GetCourseCatalogUseCase
  ) {}

  @Get()
  async getCatalog(): Promise<CourseCatalog> {
    return this.getCourseCatalogUseCase.execute();
  }
}
