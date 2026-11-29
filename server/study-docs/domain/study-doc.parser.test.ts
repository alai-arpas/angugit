import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidStudyDocSlug,
  parseStudyDocDetail,
  parseStudyDocSummary,
  sortStudyDocSummaries,
} from './study-doc.parser';

test('isValidStudyDocSlug accepts lowercase kebab-case slugs and rejects traversal/symbols', () => {
  assert.equal(isValidStudyDocSlug('02-essentials'), true);
  assert.equal(isValidStudyDocSlug('architettura-nestjs-ddd'), true);
  assert.equal(isValidStudyDocSlug('../package.json'), false);
  assert.equal(isValidStudyDocSlug('UPPERCASE'), false);
  assert.equal(isValidStudyDocSlug(''), false);
});

test('parseStudyDocDetail extracts YAML front-matter, strips header, and classifies category', () => {
  const raw = [
    '---',
    'title: "Architettura NestJS DDD"',
    'subtitle: "Bounded Context e Clean Architecture"',
    'category: "Guide Trasversali"',
    'order: 104',
    '---',
    '# Architettura NestJS DDD',
    '',
    'Contenuto di esempio con parole sufficienti per il test.',
  ].join('\n');

  const detail = parseStudyDocDetail({
    slug: 'architettura-nestjs-ddd',
    repoPath: 'docs/study/architettura-nestjs-ddd.md',
    rawContent: raw,
  });

  assert.equal(detail.title, 'Architettura NestJS DDD');
  assert.equal(detail.category, 'Guide Trasversali');
  assert.equal(detail.order, 104);
  assert.equal(detail.sectionId, null);
  assert.equal(detail.readingMinutes, 2);
  assert.ok(detail.content.startsWith('# Architettura NestJS DDD'));
});

test('sortStudyDocSummaries orders by numeric order ascending then title', () => {
  const s1 = parseStudyDocSummary({
    slug: '10-change-detection',
    repoPath: 'docs/study/10-change-detection.md',
    rawContent: '# Change Detection\nBody',
  });
  const s2 = parseStudyDocSummary({
    slug: '02-essentials',
    repoPath: 'docs/study/02-essentials.md',
    rawContent: '# Essentials\nBody',
  });

  const sorted = sortStudyDocSummaries([s1, s2]);
  assert.equal(sorted[0]?.slug, '02-essentials');
  assert.equal(sorted[1]?.slug, '10-change-detection');
});
