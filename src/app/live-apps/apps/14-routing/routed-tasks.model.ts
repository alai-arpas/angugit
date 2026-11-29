export type RouteSortOrder = 'asc' | 'desc';

export type SimulatedRouteState =
  | { readonly kind: 'no-task' }
  | { readonly kind: 'user-tasks'; readonly userId: string; readonly order: RouteSortOrder }
  | { readonly kind: 'new-task'; readonly userId: string }
  | { readonly kind: 'not-found'; readonly attemptedPath: string };

export interface RoutedUser {
  readonly id: string;
  readonly name: string;
  readonly avatar: string;
}

export interface RoutedTask {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  readonly summary: string;
  readonly dueDate: string;
}

export const ROUTED_USERS: readonly RoutedUser[] = [
  {
    id: 'u1',
    name: 'Jasmine Washington',
    avatar: '/assets/images/easytask_user_jasmine_1795979771765.jpg',
  },
  {
    id: 'u2',
    name: 'Emily Thompson',
    avatar: '/assets/images/easytask_user_emily_1795979772735.jpg',
  },
  {
    id: 'u3',
    name: 'Marcus Johnson',
    avatar: '/assets/images/easytask_user_marcus_1795979773502.jpg',
  },
];

export const INITIAL_ROUTED_TASKS: readonly RoutedTask[] = [
  {
    id: 't1',
    userId: 'u1',
    title: 'Master Angular Router',
    summary: 'Configurare rotte annidate, path params e queryParams.',
    dueDate: '2026-12-31',
  },
  {
    id: 't2',
    userId: 'u1',
    title: 'Implementare ResolveFn',
    summary: 'Precaricare i task dell’utente ordinati in base a ?order=asc|desc.',
    dueDate: '2026-11-15',
  },
  {
    id: 't3',
    userId: 'u2',
    title: 'Proteggere form con CanDeactivateFn',
    summary: 'Chiedere conferma prima di abbandonare /tasks/new con dati non salvati.',
    dueDate: '2026-10-20',
  },
  {
    id: 't4',
    userId: 'u3',
    title: 'Gestire wildcard ** NotFound',
    summary: 'Mostrare una pagina 404 dedicata per percorsi inesistenti.',
    dueDate: '2026-09-12',
  },
];

export function buildRoutedPath(state: SimulatedRouteState): string {
  switch (state.kind) {
    case 'no-task':
      return '/';
    case 'user-tasks':
      return `/users/${state.userId}/tasks?order=${state.order}`;
    case 'new-task':
      return `/users/${state.userId}/tasks/new`;
    case 'not-found':
      return state.attemptedPath;
  }
}

export function resolveSortedUserTasks(
  tasks: readonly RoutedTask[],
  userId: string,
  order: RouteSortOrder,
): RoutedTask[] {
  const filtered = tasks.filter((task) => task.userId === userId);
  return [...filtered].sort((a, b) =>
    order === 'asc' ? (a.id > b.id ? 1 : -1) : a.id > b.id ? -1 : 1,
  );
}

export function shouldBlockNavigationWithGuard(
  isOnNewTaskRoute: boolean,
  hasUnsavedDraft: boolean,
  submitted: boolean,
): boolean {
  if (!isOnNewTaskRoute || submitted) {
    return false;
  }
  return hasUnsavedDraft;
}
