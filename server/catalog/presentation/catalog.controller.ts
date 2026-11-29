/**
 * @file Controller HTTP del Bounded Context `Catalog`.
 * @boundedContext Catalog
 * @layer Presentation (Controller NestJS sottile)
 */
import { Controller, Get, Inject } from '@nestjs/common';
import { GetCourseCatalogUseCase } from '../application/get-course-catalog.use-case';
import { CourseCatalog } from '../domain/catalog.model';

/** Espone l'endpoint REST `GET /api/catalog` delegando l'orchestrazione a {@link GetCourseCatalogUseCase}. */
@Controller('api/catalog')
export class CatalogController {
  constructor(
    @Inject(GetCourseCatalogUseCase)
    private readonly getCourseCatalogUseCase: GetCourseCatalogUseCase
  ) {}

  /** Restituisce il catalogo completo delle 15 sezioni e degli snapshot finali del corso. */
  @Get()
  async getCatalog(): Promise<CourseCatalog> {
    return this.getCourseCatalogUseCase.execute();
  }
}
