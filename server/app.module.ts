import { Module } from '@nestjs/common';
import { CatalogModule } from './catalog/catalog.module';
import { SourceAccessModule } from './source-access/source-access.module';
import { StudyDocsModule } from './study-docs/study-docs.module';

@Module({
  imports: [CatalogModule, StudyDocsModule, SourceAccessModule],
})
export class AppModule {}
