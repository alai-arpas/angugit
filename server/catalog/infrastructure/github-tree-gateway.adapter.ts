/**
 * @file Adapter HTTP verso la GitHub Git Trees API per recuperare l'albero del corso.
 * @boundedContext Catalog
 * @layer Infrastructure (Adapter per {@link CourseTreeGatewayPort})
 *
 * Utilizzato sia dallo script CLI `npm run sync:catalog` sia come fallback automatico
 * di {@link GetCourseCatalogUseCase}. Include cache TTL da 60 minuti, deduplicazione
 * delle richieste concorrenti (`inflightPromise`), `redirect: 'error'` e timeout di 10s.
 */
import { Injectable } from '@nestjs/common';
import {
  GITHUB_API_ORIGIN,
  UPSTREAM_REPO_BRANCH,
  UPSTREAM_REPO_NAME,
  UPSTREAM_REPO_OWNER,
} from '../../source-access/domain/remote-source-url.policy';
import { CourseTreeGatewayPort } from '../application/course-tree.port';
import { CourseTreeItem } from '../domain/catalog.model';

const TREE_CACHE_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10_000;

/** Implementazione GitHub HTTPS di {@link CourseTreeGatewayPort}. */
@Injectable()
export class GitHubTreeGatewayAdapter implements CourseTreeGatewayPort {
  private cachedTree: { items: CourseTreeItem[]; expiresAt: number } | null = null;
  private inflightPromise: Promise<CourseTreeItem[]> | null = null;

  /**
   * Interroga `GET /repos/:owner/:repo/git/trees/:branch?recursive=1` sull'origine fissa
   * `https://api.github.com`, restituendo l'albero in cache se ancora valido.
   */
  async fetchCourseTree(): Promise<readonly CourseTreeItem[]> {
    const now = Date.now();
    if (this.cachedTree && this.cachedTree.expiresAt > now) {
      return this.cachedTree.items;
    }

    if (this.inflightPromise) {
      return this.inflightPromise;
    }

    const apiUrl = new URL(
      `/repos/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}/git/trees/${UPSTREAM_REPO_BRANCH}?recursive=1`,
      GITHUB_API_ORIGIN
    );
    if (apiUrl.origin !== GITHUB_API_ORIGIN || apiUrl.protocol !== 'https:') {
      throw new Error('Origine API GitHub non valida.');
    }

    this.inflightPromise = (async () => {
      try {
        const response = await fetch(apiUrl.toString(), {
          method: 'GET',
          redirect: 'error',
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'angular-learning-hub',
          },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });

        if (!response.ok) {
          throw new Error(`GitHub Trees API ha risposto con stato ${response.status}.`);
        }

        const payload = (await response.json()) as { tree?: CourseTreeItem[] };
        const items = Array.isArray(payload.tree) ? payload.tree : [];
        this.cachedTree = {
          items,
          expiresAt: Date.now() + TREE_CACHE_TTL_MS,
        };
        return items;
      } catch (error) {
        if (this.cachedTree) {
          return this.cachedTree.items;
        }
        throw error;
      } finally {
        this.inflightPromise = null;
      }
    })();

    return this.inflightPromise;
  }
}
