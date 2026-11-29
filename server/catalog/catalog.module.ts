/**
 * @file Modulo NestJS del Bounded Context `Catalog`.
 * @boundedContext Catalog
 * @layer Module / Dependency Injection Wiring
 *
 * Collega le Port dell'Application layer agli Adapter concreti:
 * - {@link CATALOG_REPOSITORY} -> {@link JsonCatalogRepositoryAdapter} (sorgente primaria locale validata con Zod)
 * - {@link COURSE_TREE_GATEWAY} -> {@link GitHubTreeGatewayAdapter} (fallback live su GitHub Trees API)
 * - {@link LOCAL_SERVER_FILES_SCANNER} -> {@link FsServerFilesScannerAdapter} (moduli locali `server/` e `data/catalog/`)
 */
import { Module } from '@nestjs/common';
import { CATALOG_REPOSITORY } from './application/catalog-repository.port';
import { COURSE_TREE_GATEWAY } from './application/course-tree.port';
import { GetCourseCatalogUseCase } from './application/get-course-catalog.use-case';
import { LOCAL_SERVER_FILES_SCANNER } from './application/local-server-files.port';
import { FsServerFilesScannerAdapter } from './infrastructure/fs-server-files-scanner.adapter';
import { GitHubTreeGatewayAdapter } from './infrastructure/github-tree-gateway.adapter';
import { JsonCatalogRepositoryAdapter } from './infrastructure/json-catalog-repository.adapter';
import { CatalogController } from './presentation/catalog.controller';

/** Modulo del contesto `Catalog` che espone `GET /api/catalog`. */
@Module({
  controllers: [CatalogController],
  providers: [
    GetCourseCatalogUseCase,
    {
      provide: CATALOG_REPOSITORY,
      useClass: JsonCatalogRepositoryAdapter,
    },
    {
      provide: COURSE_TREE_GATEWAY,
      useClass: GitHubTreeGatewayAdapter,
    },
    {
      provide: LOCAL_SERVER_FILES_SCANNER,
      useClass: FsServerFilesScannerAdapter,
    },
  ],
})
export class CatalogModule {}
