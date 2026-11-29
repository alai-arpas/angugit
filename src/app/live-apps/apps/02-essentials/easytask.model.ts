export interface EasyTaskUser {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly avatarUrl: string;
}

export interface EasyTaskItem {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  readonly summary: string;
  readonly dueDate: string;
}

export interface NewEasyTaskInput {
  readonly title: string;
  readonly summary: string;
  readonly dueDate: string;
}

export const EASY_TASK_STORAGE_KEY = 'angular-hub:live:02-essentials:tasks';

export const EASY_TASK_USERS: readonly EasyTaskUser[] = [
  {
    id: 'u1',
    name: 'Jasmine Washington',
    initials: 'JW',
    avatarUrl: '/assets/images/easytask_user_jasmine_1795979771765.jpg',
  },
  {
    id: 'u2',
    name: 'Emily Thompson',
    initials: 'ET',
    avatarUrl: '/assets/images/easytask_user_emily_1795979772735.jpg',
  },
  {
    id: 'u3',
    name: 'Marcus Johnson',
    initials: 'MJ',
    avatarUrl: '/assets/images/easytask_user_marcus_1795979773502.jpg',
  },
  {
    id: 'u4',
    name: 'David Miller',
    initials: 'DM',
    avatarUrl: '/assets/images/easytask_user_david_1795979775061.jpg',
  },
  {
    id: 'u5',
    name: 'Priya Patel',
    initials: 'PP',
    avatarUrl: '/assets/images/easytask_user_priya_1795979774794.jpg',
  },
  {
    id: 'u6',
    name: 'Arjun Singh',
    initials: 'AS',
    avatarUrl: '/assets/images/easytask_user_arjun_1795979775525.jpg',
  },
];

export const INITIAL_EASY_TASKS: readonly EasyTaskItem[] = [
  {
    id: 't1',
    userId: 'u1',
    title: 'Master Angular',
    summary:
      'Learn all the basic and advanced features of Angular & how to apply them.',
    dueDate: '2025-12-31',
  },
  {
    id: 't2',
    userId: 'u3',
    title: 'Build first prototype',
    summary: 'Build a first prototype of the online shop website',
    dueDate: '2024-05-31',
  },
  {
    id: 't3',
    userId: 'u3',
    title: 'Prepare issue template',
    summary:
      'Prepare and describe an issue template which will help with project management',
    dueDate: '2024-06-15',
  },
];

export function getUserTasks(
  tasks: readonly EasyTaskItem[],
  userId: string,
): EasyTaskItem[] {
  return tasks.filter((task) => task.userId === userId);
}

export function createEasyTask(
  tasks: readonly EasyTaskItem[],
  userId: string,
  input: NewEasyTaskInput,
  idFactory: () => string = () => `t-${Date.now()}`,
): EasyTaskItem[] | null {
  const title = input.title.trim();
  const summary = input.summary.trim();
  const dueDate = input.dueDate.trim();
  if (!title || !dueDate) {
    return null;
  }

  const nextTask: EasyTaskItem = {
    id: idFactory(),
    userId,
    title,
    summary: summary || 'Nessuna descrizione aggiuntiva.',
    dueDate,
  };

  return [nextTask, ...tasks];
}

export function completeEasyTask(
  tasks: readonly EasyTaskItem[],
  taskId: string,
): EasyTaskItem[] {
  return tasks.filter((task) => task.id !== taskId);
}

export function countTasksByUser(
  tasks: readonly EasyTaskItem[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const task of tasks) {
    counts[task.userId] = (counts[task.userId] ?? 0) + 1;
  }
  return counts;
}

function isValidTaskItem(candidate: unknown): candidate is EasyTaskItem {
  if (!candidate || typeof candidate !== 'object') return false;
  const record = candidate as Record<string, unknown>;
  return (
    typeof record['id'] === 'string' &&
    record['id'].length > 0 &&
    typeof record['userId'] === 'string' &&
    record['userId'].length > 0 &&
    typeof record['title'] === 'string' &&
    record['title'].length > 0 &&
    typeof record['summary'] === 'string' &&
    typeof record['dueDate'] === 'string'
  );
}

export function parseStoredEasyTasks(rawJson: string | null): EasyTaskItem[] {
  if (!rawJson) {
    return [...INITIAL_EASY_TASKS];
  }
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) {
      return [...INITIAL_EASY_TASKS];
    }
    const valid = parsed.filter(isValidTaskItem);
    if (parsed.length > 0 && valid.length === 0) {
      return [...INITIAL_EASY_TASKS];
    }
    return valid;
  } catch {
    return [...INITIAL_EASY_TASKS];
  }
}
