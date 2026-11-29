import { Module } from '@nestjs/common';
import { CatalogController } from './catalog/catalog.controller';
import { CatalogService } from './catalog/catalog.service';
import { DocsController } from './docs/docs.controller';
import { DocsService } from './docs/docs.service';
import { FilesController } from './files/files.controller';

@Module({
  controllers: [CatalogController, DocsController, FilesController],
  providers: [CatalogService, DocsService],
})
export class AppModule {}
