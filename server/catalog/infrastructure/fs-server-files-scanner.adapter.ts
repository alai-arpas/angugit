/**
 * @file Adapter su filesystem locale per indicizzare i file di `server/` e `data/catalog/`.
 * @boundedContext Catalog
 * @layer Infrastructure (Adapter per {@link LocalServerFilesScannerPort})
 *
 * Scansiona esclusivamente le due radici fisse (`server` e `data/catalog`) confinate
 * tramite `fs.realpathSync`, escludendo file nascosti, symlink esterni ed estensioni non consentite.
 */
import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  ALLOWED_EXTENSIONS,
  extractPosixExtension,
} from '../../shared/domain/safe-repo-path.policy';
import { LocalServerFilesScannerPort } from '../application/local-server-files.port';
import { LocalRepoFileItem } from '../domain/server-modules-catalog.policy';

const SCAN_ROOTS = ['server', 'data/catalog'] as const;
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);

/** Implementazione filesystem con cache in memoria di {@link LocalServerFilesScannerPort}. */
@Injectable()
export class FsServerFilesScannerAdapter implements LocalServerFilesScannerPort {
  private readonly repoRoot = process.cwd();
  private cachedItems: LocalRepoFileItem[] | null = null;

  /** Scansiona in sola lettura `server/` e `data/catalog/` restituendo l'elenco ordinato dei file validi. */
  async scanServerAndCatalogFiles(): Promise<readonly LocalRepoFileItem[]> {
    if (this.cachedItems) {
      return this.cachedItems;
    }

    const realRepoRoot = fs.realpathSync(this.repoRoot);
    const results: LocalRepoFileItem[] = [];

    for (const rootRel of SCAN_ROOTS) {
      const rootAbs = path.resolve(realRepoRoot, rootRel);
      if (!fs.existsSync(rootAbs)) continue;

      const realRootAbs = fs.realpathSync(rootAbs);
      if (!realRootAbs.startsWith(realRepoRoot + path.sep)) continue;

      this.walkDir(realRepoRoot, realRootAbs, rootRel, results);
    }

    results.sort((a, b) => a.repoPath.localeCompare(b.repoPath));
    this.cachedItems = results;
    return results;
  }

  private walkDir(
    realRepoRoot: string,
    realAllowedRoot: string,
    currentRelPosix: string,
    out: LocalRepoFileItem[]
  ): void {
    const currentAbs = path.resolve(realRepoRoot, currentRelPosix);
    const entries = fs.readdirSync(currentAbs, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) {
        continue;
      }

      const nextRelPosix = `${currentRelPosix}/${entry.name}`;
      const nextAbs = path.resolve(realRepoRoot, nextRelPosix);

      let realNext: string;
      let stats: fs.Stats;
      try {
        realNext = fs.realpathSync(nextAbs);
        stats = fs.statSync(realNext);
      } catch {
        continue;
      }

      if (!realNext.startsWith(realAllowedRoot + path.sep)) {
        continue;
      }

      if (stats.isDirectory()) {
        this.walkDir(realRepoRoot, realAllowedRoot, nextRelPosix, out);
      } else if (stats.isFile()) {
        const ext = extractPosixExtension(entry.name);
        if (ALLOWED_EXTENSIONS.has(ext)) {
          out.push({ repoPath: nextRelPosix, sizeBytes: stats.size });
        }
      }
    }
  }
}
