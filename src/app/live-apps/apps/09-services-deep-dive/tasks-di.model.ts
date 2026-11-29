export type DiTaskStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE';
export type DiTaskFilter = 'all' | 'open' | 'in-progress' | 'done';

export interface DiTaskStatusOption {
  readonly value: Exclude<DiTaskFilter, 'all'>;
  readonly taskStatus: DiTaskStatus;
  readonly text: string;
}

export interface DiTask {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: DiTaskStatus;
}

export const DI_TASK_STATUS_OPTIONS: readonly DiTaskStatusOption[] = [
  { value: 'open', taskStatus: 'OPEN', text: 'Open' },
  { value: 'in-progress', taskStatus: 'IN_PROGRESS', text: 'In-Progress' },
  { value: 'done', taskStatus: 'DONE', text: 'Completed' },
];

export const INITIAL_DI_TASKS: readonly DiTask[] = [
  {
    id: 'di-1',
    title: 'Configurare InjectionToken custom',
    description: 'Registrare TASK_STATUS_OPTIONS nel provider locale di TasksListComponent.',
    status: 'IN_PROGRESS',
  },
  {
    id: 'di-2',
    title: 'Iniettare LoggingService dentro TasksService',
    description: 'Verificare la risoluzione gerarchica tramite inject(LoggingService).',
    status: 'OPEN',
  },
  {
    id: 'di-3',
    title: 'Esporre signal readonly dal service',
    description: 'Usare this.tasks.asReadonly() per impedire mutazioni esterne.',
    status: 'DONE',
  },
];

export function mapOptionValueToTaskStatus(value: string): DiTaskStatus {
  switch (value) {
    case 'in-progress':
      return 'IN_PROGRESS';
    case 'done':
      return 'DONE';
    case 'open':
    default:
      return 'OPEN';
  }
}

export function formatTaskStatusLabel(status: DiTaskStatus): string {
  switch (status) {
    case 'IN_PROGRESS':
      return 'Working on it';
    case 'DONE':
      return 'Completed';
    case 'OPEN':
    default:
      return 'Open';
  }
}

export function filterDiTasks(tasks: readonly DiTask[], filter: DiTaskFilter): DiTask[] {
  switch (filter) {
    case 'open':
      return tasks.filter((t) => t.status === 'OPEN');
    case 'in-progress':
      return tasks.filter((t) => t.status === 'IN_PROGRESS');
    case 'done':
      return tasks.filter((t) => t.status === 'DONE');
    case 'all':
    default:
      return [...tasks];
  }
}
