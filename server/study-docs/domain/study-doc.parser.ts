import {
  RawStudyDocFile,
  StudyDocCategory,
  StudyDocDetail,
  StudyDocSummary,
} from './study-doc.model';

const SLUG_REGEX = /^[a-z0-9-]+$/;

const KNOWN_GUIDE_SLUGS = new Set([
  'percorso-pratico',
  'checklist-pattern',
  'risorse-ufficiali',
  'architettura-nestjs-ddd',
]);

export function isValidStudyDocSlug(slug: string): boolean {
  return typeof slug === 'string' && slug.length > 0 && slug.length <= 120 && SLUG_REGEX.test(slug);
}

export function extractFrontMatter(raw: string): Record<string, string> {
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

export function stripFrontMatter(raw: string): string {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trimStart();
}

export function estimateReadingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 180));
}

export function parseStudyDocSummary(file: RawStudyDocFile): StudyDocSummary {
  const meta = extractFrontMatter(file.rawContent);
  const body = stripFrontMatter(file.rawContent);

  const h1Match = /^#\s+(.+)$/m.exec(body);
  const title = meta['title'] ?? h1Match?.[1]?.trim() ?? file.slug;
  const subtitle = meta['subtitle'] ?? '';

  const isGuide =
    meta['category'] === 'Guide Trasversali' || KNOWN_GUIDE_SLUGS.has(file.slug);
  const category: StudyDocCategory = isGuide ? 'Guide Trasversali' : 'Sezioni del Corso';

  const orderNum = meta['order']
    ? Number.parseInt(meta['order'], 10)
    : /^(\d+)-/.test(file.slug)
      ? Number.parseInt(file.slug.slice(0, 2), 10)
      : 100;

  const sectionId = meta['section'] ?? (/^\d+-/.test(file.slug) ? file.slug : null);

  return {
    slug: file.slug,
    title,
    subtitle,
    category,
    order: Number.isNaN(orderNum) ? 100 : orderNum,
    sectionId,
    repoPath: file.repoPath,
    readingMinutes: estimateReadingMinutes(body),
  };
}

export function parseStudyDocDetail(file: RawStudyDocFile): StudyDocDetail {
  const summary = parseStudyDocSummary(file);
  const content = stripFrontMatter(file.rawContent);
  return {
    ...summary,
    content,
  };
}

export function sortStudyDocSummaries(docs: readonly StudyDocSummary[]): StudyDocSummary[] {
  return [...docs].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
