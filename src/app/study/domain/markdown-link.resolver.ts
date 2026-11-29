export type ResolvedMarkdownLink =
  | { kind: 'doc'; slug: string }
  | { kind: 'repo-file'; repoPath: string }
  | { kind: 'external'; url: string }
  | { kind: 'anchor'; hash: string }
  | { kind: 'blocked'; reason: string };

const BLOCKED_SCHEMES = /^(javascript|data|vbscript|file):/i;
const DOC_SLUG_RE = /^[a-z0-9-]+$/;

export function resolveMarkdownHref(rawHref: string): ResolvedMarkdownLink {
  const href = rawHref.trim();
  if (!href) {
    return { kind: 'blocked', reason: 'Empty href' };
  }

  if (BLOCKED_SCHEMES.test(href)) {
    return { kind: 'blocked', reason: 'Disallowed URI scheme' };
  }

  if (href.startsWith('#')) {
    return { kind: 'anchor', hash: href.slice(1) };
  }

  if (/^https?:\/\//i.test(href)) {
    return { kind: 'external', url: href };
  }

  const cleaned = href.replace(/^\.\//, '').replace(/^\/+/, '');
  if (cleaned.includes('..')) {
    return { kind: 'blocked', reason: 'Path traversal in link' };
  }

  if (
    cleaned.startsWith('code-snapshots/') ||
    cleaned.startsWith('server/') ||
    cleaned.startsWith('data/catalog/')
  ) {
    return { kind: 'repo-file', repoPath: cleaned };
  }

  if (cleaned.startsWith('docs/study/') && cleaned.endsWith('.md')) {
    const slug = cleaned.slice('docs/study/'.length, -3);
    if (DOC_SLUG_RE.test(slug)) {
      return { kind: 'doc', slug };
    }
  }

  if (cleaned.endsWith('.md') && !cleaned.includes('/')) {
    const slug = cleaned.slice(0, -3);
    if (DOC_SLUG_RE.test(slug)) {
      return { kind: 'doc', slug };
    }
  }

  return { kind: 'blocked', reason: 'Unsupported relative link target' };
}
