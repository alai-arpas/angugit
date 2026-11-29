/**
 * @file Adapter su filesystem locale per leggere le schede Markdown da `docs/study/`.
 * @boundedContext Study Docs
 * @layer Infrastructure (Adapter per {@link StudyDocRepositoryPort})
 *
 * Ogni file letto viene prima validato tramite {@link resolveSafeLocalFilePath}
 * per prevenire path traversal e symlink esterni alla directory `docs/study/`.
 */
import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { resolveSafeLocalFilePath } from '../../source-access/infrastructure/local-path-confinement';
import { StudyDocRepositoryPort } from '../application/study-doc-repository.port';
import { RawStudyDocFile } from '../domain/study-doc.model';
import { isValidStudyDocSlug } from '../domain/study-doc.parser';

/** Implementazione filesystem di {@link StudyDocRepositoryPort} con scoperta dinamica dei `.md`. */
@Injectable()
export class FsStudyDocRepositoryAdapter implements StudyDocRepositoryPort {
  private readonly repoRoot = process.cwd();
  private readonly docsDir = path.join(this.repoRoot, 'docs', 'study');

  /** Scansiona `docs/study/` e legge tutti i file `.md` con slug valido e percorso confinato. */
  async findAllRaw(): Promise<readonly RawStudyDocFile[]> {
    let entries: string[];
    try {
      entries = await fs.readdir(this.docsDir);
    } catch {
      return [];
    }

    const mdFiles = entries.filter((name) => name.endsWith('.md') && !name.startsWith('.')).sort();
    const results: RawStudyDocFile[] = [];

    for (const fileName of mdFiles) {
      const slug = fileName.replace(/\.md$/, '');
      if (!isValidStudyDocSlug(slug)) continue;

      const repoPath = `docs/study/${fileName}`;
      const resolved = resolveSafeLocalFilePath(this.repoRoot, repoPath);
      if (!resolved.ok) continue;

      const rawContent = await fs.readFile(resolved.canonicalPath, 'utf8');
      results.push({ slug, repoPath, rawContent });
    }

    return results;
  }

  /** Legge il singolo file `docs/study/<slug>.md` dopo validazione slug e confinamento `realpathSync`. */
  async findRawBySlug(slug: string): Promise<RawStudyDocFile | null> {
    if (!isValidStudyDocSlug(slug)) {
      return null;
    }

    const repoPath = `docs/study/${slug}.md`;
    const resolved = resolveSafeLocalFilePath(this.repoRoot, repoPath);
    if (!resolved.ok) {
      return null;
    }

    const rawContent = await fs.readFile(resolved.canonicalPath, 'utf8');
    return { slug, repoPath, rawContent };
  }
}
