import { computed, Injectable, signal } from '@angular/core';
import {
  completeEasyTask,
  countTasksByUser,
  createEasyTask,
  EASY_TASK_STORAGE_KEY,
  EASY_TASK_USERS,
  EasyTaskItem,
  EasyTaskUser,
  getUserTasks,
  INITIAL_EASY_TASKS,
  NewEasyTaskInput,
  parseStoredEasyTasks,
} from '../domain/easytask.model';

export interface EasyTaskLiveEvent {
  readonly pattern: string;
  readonly detail: string;
  readonly sourcePath: string;
}

@Injectable({ providedIn: 'root' })
export class EasyTaskLiveStore {
  readonly users: readonly EasyTaskUser[] = EASY_TASK_USERS;

  private readonly tasksState = signal<EasyTaskItem[]>(this.readFromStorage());
  private readonly selectedUserIdState = signal<string | null>(null);
  private readonly isAddingTaskState = signal<boolean>(false);
  private readonly lastEventState = signal<EasyTaskLiveEvent>({
    pattern: 'Bootstrap & @if/@else',
    detail: 'Nessun utente selezionato: Angular mostra il ramo @else (#fallback).',
    sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.html',
  });

  readonly tasks = this.tasksState.asReadonly();
  readonly selectedUserId = this.selectedUserIdState.asReadonly();
  readonly isAddingTask = this.isAddingTaskState.asReadonly();
  readonly lastEvent = this.lastEventState.asReadonly();

  readonly selectedUser = computed<EasyTaskUser | null>(() => {
    const id = this.selectedUserIdState();
    if (!id) return null;
    return this.users.find((user) => user.id === id) ?? null;
  });

  readonly selectedUserTasks = computed<EasyTaskItem[]>(() => {
    const id = this.selectedUserIdState();
    if (!id) return [];
    return getUserTasks(this.tasksState(), id);
  });

  readonly taskCountsByUser = computed<Record<string, number>>(() =>
    countTasksByUser(this.tasksState()),
  );

  readonly totalTasksCount = computed<number>(() => this.tasksState().length);

  selectUser(userId: string): void {
    const user = this.users.find((u) => u.id === userId);
    if (!user) return;
    this.selectedUserIdState.set(userId);
    this.isAddingTaskState.set(false);
    this.lastEventState.set({
      pattern: 'Event Binding (select) + @Input()',
      detail: `UserComponent emette "${userId}" -> TasksComponent mostra i task di ${user.name}.`,
      sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts',
    });
  }

  openAddTaskDialog(): void {
    if (!this.selectedUserIdState()) return;
    this.isAddingTaskState.set(true);
    this.lastEventState.set({
      pattern: 'Render condizionale @if (isAddingTask)',
      detail: 'Aperto il dialog modale <app-new-task> per creare una nuova attività.',
      sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/new-task/new-task.component.ts',
    });
  }

  closeAddTaskDialog(): void {
    this.isAddingTaskState.set(false);
  }

  addTask(input: NewEasyTaskInput): boolean {
    const userId = this.selectedUserIdState();
    if (!userId) return false;
    const updated = createEasyTask(this.tasksState(), userId, input);
    if (!updated) return false;

    this.tasksState.set(updated);
    this.saveToStorage(updated);
    this.isAddingTaskState.set(false);
    this.lastEventState.set({
      pattern: 'TasksService.addTask() + localStorage',
      detail: `Aggiunto "${input.title.trim()}" e salvato su localStorage (${updated.length} task totali).`,
      sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts',
    });
    return true;
  }

  completeTask(taskId: string): void {
    const target = this.tasksState().find((t) => t.id === taskId);
    const updated = completeEasyTask(this.tasksState(), taskId);
    this.tasksState.set(updated);
    this.saveToStorage(updated);
    this.lastEventState.set({
      pattern: 'TasksService.removeTask() + localStorage',
      detail: target
        ? `Completato "${target.title}" e rimosso dallo stato persistito.`
        : 'Task completato e aggiornato su localStorage.',
      sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/task/task.component.ts',
    });
  }

  resetDemo(): void {
    const defaults = [...INITIAL_EASY_TASKS];
    this.tasksState.set(defaults);
    this.selectedUserIdState.set(null);
    this.isAddingTaskState.set(false);
    this.saveToStorage(defaults);
    this.lastEventState.set({
      pattern: 'Ripristino snapshot iniziale',
      detail: 'Ripristinati i 3 task originali di 36-localstorage e azzerata la selezione utente.',
      sourcePath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts',
    });
  }

  private readFromStorage(): EasyTaskItem[] {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return [...INITIAL_EASY_TASKS];
      }
      return parseStoredEasyTasks(window.localStorage.getItem(EASY_TASK_STORAGE_KEY));
    } catch {
      return [...INITIAL_EASY_TASKS];
    }
  }

  private saveToStorage(tasks: readonly EasyTaskItem[]): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(EASY_TASK_STORAGE_KEY, JSON.stringify(tasks));
      }
    } catch {
      // Ignore storage quota / private browsing errors cleanly
    }
  }
}
