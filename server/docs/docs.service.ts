import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { resolveSafeRepoPath } from '../security/file-confinement.guard';

export type StudyDocCategory = 'Sezioni del Corso' | 'Guide Trasversali';

export interface StudyDocSummaryDto {
  slug: string;
  title: string;
  subtitle: string;
  category: StudyDocCategory;
  order: number;
  sectionId: string | null;
  repoPath: string;
  readingMinutes: number;
}

export interface StudyDocDetailDto extends StudyDocSummaryDto {
  content: string;
}

const SLUG_REGEX = /^[a-z0-9-]+$/;

@Injectable()
export class DocsService {
  private readonly repoRoot = process.cwd();
  private readonly docsDir = path.join(this.repoRoot, 'docs', 'study');

  listDocs(): StudyDocSummaryDto[] {
    if (!fs.existsSync(this.docsDir)) {
      return [];
    }

    const files = fs
      .readdirSync(this.docsDir)
      .filter((name) => name.endsWith('.md') && !name.startsWith('.'))
      .sort();

    const docs: StudyDocSummaryDto[] = [];
    for (const file of files) {
      const slug = file.replace(/\.md$/, '');
      if (!SLUG_REGEX.test(slug)) continue;

      const repoPath = `docs/study/${file}`;
      const resolved = resolveSafeRepoPath(this.repoRoot, repoPath);
      if (!resolved.ok) continue;

      const raw = fs.readFileSync(resolved.canonicalPath, 'utf8');
      docs.push(this.parseSummary(slug, repoPath, raw));
    }

    return docs.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  }

  getDocBySlug(slug: string): StudyDocDetailDto {
    if (!SLUG_REGEX.test(slug)) {
      throw new BadRequestException('Slug documento non valido.');
    }

    const repoPath = `docs/study/${slug}.md`;
    const resolved = resolveSafeRepoPath(this.repoRoot, repoPath);
    if (!resolved.ok) {
      throw new NotFoundException('Scheda di studio non trovata.');
    }

    const raw = fs.readFileSync(resolved.canonicalPath, 'utf8');
    const summary = this.parseSummary(slug, repoPath, raw);
    const content = this.stripFrontMatter(raw);

    return {
      ...summary,
      content,
    };
  }

  private parseSummary(slug: string, repoPath: string, raw: string): StudyDocSummaryDto {
    const meta = this.extractFrontMatter(raw);
    const body = this.stripFrontMatter(raw);

    const h1Match = /^#\s+(.+)$/m.exec(body);
    const title = meta['title'] ?? h1Match?.[1]?.trim() ?? slug;
    const subtitle = meta['subtitle'] ?? '';
    const isGuide =
      meta['category'] === 'Guide Trasversali' ||
      slug === 'percorso-pratico' ||
      slug === 'checklist-pattern' ||
      slug === 'risorse-ufficiali';
    const category: StudyDocCategory = isGuide ? 'Guide Trasversali' : 'Sezioni del Corso';

    const orderNum = meta['order']
      ? Number.parseInt(meta['order'], 10)
      : /^(\d+)-/.test(slug)
        ? Number.parseInt(slug.slice(0, 2), 10)
        : 100;

    const sectionId = meta['section'] ?? (/^\d+-/.test(slug) ? slug : null);
    const words = body.split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(2, Math.round(words / 180));

    return {
      slug,
      title,
      subtitle,
      category,
      order: Number.isNaN(orderNum) ? 100 : orderNum,
      sectionId,
      repoPath,
      readingMinutes,
    };
  }

  private extractFrontMatter(raw: string): Record<string, string> {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw);
    if (!match) return {};

    const result: Record<string, string> = {};
    for (const line of match[1].split(/\r?\n/)) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      if (key) result[key] = val;
    }
    return result;
  }

  private stripFrontMatter(raw: string): string {
    return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trimStart();
  }
}
