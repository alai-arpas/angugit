/**
 * @file Use Case applicativo per ottenere il catalogo completo delle 15 sezioni del corso.
 * @boundedContext Catalog
 * @layer Application (Use Case)
 *
 * Strategia a doppia sorgente:
 * 1. Sorgente primaria: {@link CATALOG_REPOSITORY} (file JSON validati in `data/catalog/`).
 * 2. Fallback automatico: {@link COURSE_TREE_GATEWAY} (GitHub Trees API + cache in memoria 60 min).
 */
import { Inject, Injectable, Optional } from '@nestjs/common';
import { UPSTREAM_REPO_URL } from '../../source-access/domain/remote-source-url.policy';
import { buildCatalogFromTree } from '../domain/catalog-builder.policy';
import { SECTION_DIDACTIC_METADATA } from '../domain/catalog.metadata';
import { CourseCatalog } from '../domain/catalog.model';
import { buildServerCatalogSections } from '../domain/server-modules-catalog.policy';
import { CATALOG_REPOSITORY, CatalogRepositoryPort } from './catalog-repository.port';
import { COURSE_TREE_GATEWAY, CourseTreeGatewayPort } from './course-tree.port';
import {
  LOCAL_SERVER_FILES_SCANNER,
  LocalServerFilesScannerPort,
} from './local-server-files.port';

const LIVE_FALLBACK_CACHE_TTL_MS = 60 * 60 * 1000;

/** Orchestra il caricamento del catalogo privilegiando i file JSON strutturati locali e aggiungendo i moduli NestJS & Zod. */
@Injectable()
export class GetCourseCatalogUseCase {
  private cachedFallback: { data: CourseCatalog; expiresAt: number } | null = null;

  constructor(
    @Inject(CATALOG_REPOSITORY)
    private readonly catalogRepository: CatalogRepositoryPort,
    @Inject(COURSE_TREE_GATEWAY)
    private readonly courseTreeGateway: CourseTreeGatewayPort,
    @Optional()
    @Inject(LOCAL_SERVER_FILES_SCANNER)
    private readonly localServerScanner?: LocalServerFilesScannerPort
  ) {}

  /**
   * Restituisce il {@link CourseCatalog} da `data/catalog/` se disponibile,
   * altrimenti interroga GitHub via {@link CourseTreeGatewayPort}, unendo i moduli locali `server/` e `data/catalog/`.
   */
  async execute(): Promise<CourseCatalog> {
    const baseCatalog = await this.loadBaseCatalog();
    if (!this.localServerScanner) {
      return baseCatalog;
    }

    const serverFiles = await this.localServerScanner.scanServerAndCatalogFiles();
    const serverSections = buildServerCatalogSections(serverFiles);
    if (serverSections.length === 0) {
      return baseCatalog;
    }

    const mergedSections = [...baseCatalog.sections, ...serverSections];
    const totalFilesInFinalSnapshots = mergedSections.reduce((sum, s) => sum + s.fileCount, 0);

    return {
      ...baseCatalog,
      totalSections: mergedSections.length,
      totalFilesInFinalSnapshots,
      sections: mergedSections,
    };
  }

  private async loadBaseCatalog(): Promise<CourseCatalog> {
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
