export type DemoPermission = 'admin' | 'user' | 'guest';

export interface DemoResourceLink {
  readonly label: string;
  readonly href: string;
  readonly queryParam?: string;
}

export const DEMO_LEARNING_LINKS: readonly DemoResourceLink[] = [
  {
    label: 'Angular Documentation',
    href: 'https://angular.dev',
    queryParam: 'myapp-docs-link',
  },
  {
    label: 'Academind Courses',
    href: 'https://academind.com/courses',
    queryParam: 'myapp-courses-link',
  },
  {
    label: 'Google Search (Angular)',
    href: 'https://www.google.com/search?q=angular',
  },
];

export function authenticateDemoUser(email: string, password: string): DemoPermission {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === 'admin@example.com' && password === 'admin') {
    return 'admin';
  }
  if (normalizedEmail === 'user@example.com' && password === 'user') {
    return 'user';
  }
  return 'guest';
}

export function appendSafeLinkQueryParam(url: string, queryParam: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('from', queryParam);
    return parsed.toString();
  } catch {
    return url;
  }
}
