/**
 * @file Composition Root del backend NestJS.
 * @layer Composition Root
 *
 * Assembla esclusivamente i 3 Bounded Context indipendenti del progetto
 * (`Catalog`, `Study Docs`, `Source Access`) senza ospitare logica di business.
 */
import { Module } from '@nestjs/common';
import { CatalogModule } from './catalog/catalog.module';
import { SourceAccessModule } from './source-access/source-access.module';
import { StudyDocsModule } from './study-docs/study-docs.module';

/** Modulo radice NestJS che compone i 3 Bounded Context del backend. */
@Module({
  imports: [CatalogModule, StudyDocsModule, SourceAccessModule],
})
export class AppModule {}
