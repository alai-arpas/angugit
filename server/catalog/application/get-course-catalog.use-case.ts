import { Inject, Injectable } from '@nestjs/common';
import { UPSTREAM_REPO_URL } from '../../source-access/domain/remote-source-url.policy';
import { buildCatalogFromTree } from '../domain/catalog-builder.policy';
import { SECTION_DIDACTIC_METADATA } from '../domain/catalog.metadata';
import { CourseCatalog } from '../domain/catalog.model';
import { COURSE_TREE_GATEWAY, CourseTreeGatewayPort } from './course-tree.port';

const CATALOG_CACHE_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class GetCourseCatalogUseCase {
  private cachedCatalog: { data: CourseCatalog; expiresAt: number } | null = null;

  constructor(
    @Inject(COURSE_TREE_GATEWAY)
    private readonly courseTreeGateway: CourseTreeGatewayPort
  ) {}

  async execute(): Promise<CourseCatalog> {
    if (this.cachedCatalog && this.cachedCatalog.expiresAt > Date.now()) {
      return this.cachedCatalog.data;
    }

    const treeItems = await this.courseTreeGateway.fetchCourseTree();
    const catalog = buildCatalogFromTree(treeItems, SECTION_DIDACTIC_METADATA, UPSTREAM_REPO_URL);
    this.cachedCatalog = {
      data: catalog,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    };
    return catalog;
  }
}
