import { Inject, Injectable } from '@nestjs/common';
import { UPSTREAM_REPO_URL } from '../../source-access/domain/remote-source-url.policy';
import { buildCatalogFromTree } from '../domain/catalog-builder.policy';
import { SECTION_DIDACTIC_METADATA } from '../domain/catalog.metadata';
import { CourseCatalog } from '../domain/catalog.model';
import { CATALOG_REPOSITORY, CatalogRepositoryPort } from './catalog-repository.port';
import { COURSE_TREE_GATEWAY, CourseTreeGatewayPort } from './course-tree.port';

const LIVE_FALLBACK_CACHE_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class GetCourseCatalogUseCase {
  private cachedFallback: { data: CourseCatalog; expiresAt: number } | null = null;

  constructor(
    @Inject(CATALOG_REPOSITORY)
    private readonly catalogRepository: CatalogRepositoryPort,
    @Inject(COURSE_TREE_GATEWAY)
    private readonly courseTreeGateway: CourseTreeGatewayPort
  ) {}

  async execute(): Promise<CourseCatalog> {
    const localCatalog = await this.catalogRepository.loadCatalog();
    if (localCatalog) {
      return localCatalog;
    }

    if (this.cachedFallback && this.cachedFallback.expiresAt > Date.now()) {
      return this.cachedFallback.data;
    }

    const treeItems = await this.courseTreeGateway.fetchCourseTree();
    const liveCatalog: CourseCatalog = {
      ...buildCatalogFromTree(treeItems, SECTION_DIDACTIC_METADATA, UPSTREAM_REPO_URL),
      dataSource: 'github-live',
    };
    this.cachedFallback = {
      data: liveCatalog,
      expiresAt: Date.now() + LIVE_FALLBACK_CACHE_TTL_MS,
    };
    return liveCatalog;
  }
}
