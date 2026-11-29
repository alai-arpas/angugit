import { Module } from '@nestjs/common';
import { COURSE_TREE_GATEWAY } from './application/course-tree.port';
import { GetCourseCatalogUseCase } from './application/get-course-catalog.use-case';
import { GitHubTreeGatewayAdapter } from './infrastructure/github-tree-gateway.adapter';
import { CatalogController } from './presentation/catalog.controller';

@Module({
  controllers: [CatalogController],
  providers: [
    GetCourseCatalogUseCase,
    {
      provide: COURSE_TREE_GATEWAY,
      useClass: GitHubTreeGatewayAdapter,
    },
  ],
})
export class CatalogModule {}
