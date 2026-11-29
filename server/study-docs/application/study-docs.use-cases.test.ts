import test from 'node:test';
import assert from 'node:assert/strict';
import { GetStudyDocBySlugUseCase } from './get-study-doc-by-slug.use-case';
import { ListStudyDocsUseCase } from './list-study-docs.use-case';
import { StudyDocRepositoryPort } from './study-doc-repository.port';

const fakeRepository: StudyDocRepositoryPort = {
  async findAllRaw() {
    return [
      {
        slug: 'percorso-pratico',
        repoPath: 'docs/study/percorso-pratico.md',
        rawContent: '---\ntitle: Percorso Pratico\ncategory: Guide Trasversali\norder: 101\n---\n# Percorso\n',
      },
      {
        slug: '02-essentials',
        repoPath: 'docs/study/02-essentials.md',
        rawContent: '---\ntitle: 02. Essentials\norder: 2\n---\n# Essentials\n',
      },
    ];
  },
  async findRawBySlug(slug) {
    if (slug === '02-essentials') {
      return {
        slug,
        repoPath: 'docs/study/02-essentials.md',
        rawContent: '---\ntitle: 02. Essentials\norder: 2\n---\n# Essentials\nTesto guida.',
      };
    }
    return null;
  },
};

test('ListStudyDocsUseCase lists and sorts docs via repository port', async () => {
  const listUseCase = new ListStudyDocsUseCase(fakeRepository);
  const docs = await listUseCase.execute();
  assert.equal(docs.length, 2);
  assert.equal(docs[0]?.slug, '02-essentials');
  assert.equal(docs[1]?.slug, 'percorso-pratico');
});

test('GetStudyDocBySlugUseCase returns INVALID_SLUG, NOT_FOUND, or parsed doc cleanly', async () => {
  const getUseCase = new GetStudyDocBySlugUseCase(fakeRepository);

  const invalid = await getUseCase.execute('../secret');
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.equal(invalid.code, 'INVALID_SLUG');

  const missing = await getUseCase.execute('non-existent');
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.code, 'NOT_FOUND');

  const ok = await getUseCase.execute('02-essentials');
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.doc.title, '02. Essentials');
});
