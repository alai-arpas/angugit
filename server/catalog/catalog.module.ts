import { Module } from '@nestjs/common';
import { CATALOG_REPOSITORY } from './application/catalog-repository.port';
import { COURSE_TREE_GATEWAY } from './application/course-tree.port';
import { GetCourseCatalogUseCase } from './application/get-course-catalog.use-case';
import { GitHubTreeGatewayAdapter } from './infrastructure/github-tree-gateway.adapter';
import { JsonCatalogRepositoryAdapter } from './infrastructure/json-catalog-repository.adapter';
import { CatalogController } from './presentation/catalog.controller';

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
  ],
})
export class CatalogModule {}
