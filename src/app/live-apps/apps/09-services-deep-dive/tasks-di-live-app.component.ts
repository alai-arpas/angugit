import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injectable,
  InjectionToken,
  input,
  output,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  DI_TASK_STATUS_OPTIONS,
  DiTask,
  DiTaskFilter,
  DiTaskStatus,
  DiTaskStatusOption,
  filterDiTasks,
  formatTaskStatusLabel,
  INITIAL_DI_TASKS,
  mapOptionValueToTaskStatus,
} from './tasks-di.model';

const LIVE_TASK_STATUS_OPTIONS = new InjectionToken<readonly DiTaskStatusOption[]>(
  'live-task-status-options',
);

@Injectable()
class LiveDiLoggingService {
  private readonly entries = signal<readonly string[]>([
    '[init]: TasksService & TASK_STATUS_OPTIONS risolti via ElementInjector',
  ]);
  readonly allEntries = this.entries.asReadonly();

  log(message: string): void {
    const timeStamp = new Date().toLocaleTimeString('it-IT');
    this.entries.update((prev) => [`[${timeStamp}]: ${message}`, ...prev].slice(0, 6));
  }

  reset(): void {
    this.entries.set(['[reset]: TasksService & TASK_STATUS_OPTIONS ripristinati']);
  }
}

@Injectable()
class LiveDiTasksService {
  private readonly loggingService = inject(LiveDiLoggingService);
  private readonly tasks = signal<readonly DiTask[]>([...INITIAL_DI_TASKS]);
  readonly allTasks = this.tasks.asReadonly();

  addTask(title: string, description: string): void {
    const newTask: DiTask = {
      id: `di-${Date.now()}`,
      title,
      description,
      status: 'OPEN',
    };
    this.tasks.update((oldTasks) => [newTask, ...oldTasks]);
    this.loggingService.log(`ADDED TASK WITH TITLE "${title}"`);
  }

  updateTaskStatus(taskId: string, newStatus: DiTaskStatus): void {
    this.tasks.update((oldTasks) =>
      oldTasks.map((task) => (task.id === taskId ? { ...task, status: newStatus } : task)),
    );
    this.loggingService.log(`CHANGE TASK STATUS TO ${newStatus}`);
  }

  reset(): void {
    this.tasks.set([...INITIAL_DI_TASKS]);
    this.loggingService.reset();
  }
}

const SNAPSHOT_ROOT = 'code-snapshots/09-services-deep-dive/06-finished/src/app';

@Component({
  selector: 'app-tasks-di-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LiveIconComponent],
  providers: [
    LiveDiLoggingService,
    LiveDiTasksService,
    { provide: LIVE_TASK_STATUS_OPTIONS, useValue: DI_TASK_STATUS_OPTIONS },
  ],
  template: `
    <div class="bg-[#1C1B18] text-stone-100 p-5 sm:p-7 space-y-6">
      <!-- New Task Form (Reactive) -->
      <form
        [formGroup]="taskForm"
        (ngSubmit)="onAddTask()"
        class="bg-[#262420] border border-amber-500/20 rounded-xl p-5 space-y-4"
      >
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
            New Task · ElementInjector Service
          </h3>
          <span class="font-mono text-[11px] text-stone-400">
            inject(TasksServiceToken)
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="di-title" class="block text-xs font-medium text-stone-300 mb-1">
              Titolo
            </label>
            <input
              id="di-title"
              type="text"
              formControlName="title"
              placeholder="Es. Creare Custom InjectionToken"
              class="w-full rounded-lg bg-[#1A1916] border border-stone-700 px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label for="di-desc" class="block text-xs font-medium text-stone-300 mb-1">
              Descrizione
            </label>
            <input
              id="di-desc"
              type="text"
              formControlName="description"
              placeholder="Dettaglio del task..."
              class="w-full rounded-lg bg-[#1A1916] border border-stone-700 px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            [disabled]="taskForm.invalid"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-400 text-stone-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <app-live-icon name="add_task" />
            Add Task
          </button>
        </div>
      </form>

      <!-- My Tasks List + Filter -->
      <div class="bg-[#262420] border border-stone-700/80 rounded-xl p-5 space-y-4">
        <header class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-700/80">
          <div>
            <h3 class="font-display text-base font-bold text-white">My Tasks</h3>
            <p class="text-xs text-stone-400">
              Opzioni lette tramite <code class="text-amber-300">inject(TASK_STATUS_OPTIONS)</code>
            </p>
          </div>

          <label class="inline-flex items-center gap-2 text-xs text-stone-300">
            <span>Filtro:</span>
            <select
              aria-label="Filtra task per stato"
              [value]="selectedFilter()"
              (change)="onFilterChange($event)"
              class="rounded-lg bg-[#1A1916] border border-stone-600 px-2.5 py-1.5 text-xs text-amber-200 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="all">All ({{ tasksService.allTasks().length }})</option>
              @for (option of statusOptions; track option.value) {
                <option [value]="option.value">{{ option.text }}</option>
              }
            </select>
          </label>
        </header>

        @if (filteredTasks().length === 0) {
          <p class="text-sm text-stone-400 py-4 text-center">
            Nessun task nello stato selezionato.
          </p>
        } @else {
          <ul class="space-y-3">
            @for (task of filteredTasks(); track task.id) {
              <li
                class="rounded-xl p-4 border transition-colors"
                [class]="
                  task.status === 'DONE'
                    ? 'bg-emerald-950/30 border-emerald-500/30'
                    : task.status === 'IN_PROGRESS'
                      ? 'bg-amber-950/30 border-amber-500/35'
                      : 'bg-[#1D1C19] border-stone-700'
                "
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2">
                      <h4 class="text-sm font-semibold text-white">{{ task.title }}</h4>
                      <span
                        class="text-[11px] font-mono px-2 py-0.5 rounded-md"
                        [class]="
                          task.status === 'DONE'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : task.status === 'IN_PROGRESS'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-stone-700 text-stone-200'
                        "
                      >
                        {{ formatStatus(task.status) }}
                      </span>
                    </div>
                    <p class="text-xs text-stone-400 mt-1">{{ task.description }}</p>
                  </div>

                  <div class="flex items-center gap-2 shrink-0">
                    <select
                      [attr.aria-label]="'Cambia stato per ' + task.title"
                      (change)="onStatusChange(task.id, $event)"
                      class="rounded-lg bg-[#151412] border border-stone-600 px-2.5 py-1.5 text-xs text-stone-100 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      @for (option of statusOptions; track option.value) {
                        <option
                          [value]="option.value"
                          [selected]="task.status === option.taskStatus"
                        >
                          {{ option.text }}
                        </option>
                      }
                    </select>
                  </div>
                </div>
              </li>
            }
          </ul>
        }
      </div>

      <!-- Injected LoggingService Output -->
      <div class="bg-[#151412] border border-stone-800 rounded-xl p-4">
        <div class="flex items-center gap-2 text-xs font-mono text-amber-300 mb-2">
          <app-live-icon name="terminal" />
          <span>LoggingService (iniettato dentro TasksService)</span>
        </div>
        <ul class="space-y-1 font-mono text-[11px] text-stone-400">
          @for (entry of loggingService.allEntries(); track $index) {
            <li [class]="$index === 0 ? 'text-amber-200' : 'text-stone-400'">{{ entry }}</li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class TasksDiLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly tasksService = inject(LiveDiTasksService);
  readonly loggingService = inject(LiveDiLoggingService);
  readonly statusOptions = inject(LIVE_TASK_STATUS_OPTIONS);

  readonly selectedFilter = signal<DiTaskFilter>('all');

  readonly filteredTasks = computed(() =>
    filterDiTasks(this.tasksService.allTasks(), this.selectedFilter()),
  );

  readonly taskForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.tasksService.reset();
        this.selectedFilter.set('all');
        this.taskForm.reset({ title: '', description: '' });
        this.emitTelemetry(
          'Reset TasksService & LoggingService',
          'Ripristinato lo stato iniziale del service scoped e svuotata la cronologia del LoggingService.',
          `${SNAPSHOT_ROOT}/tasks/tasks.service.ts`,
        );
      }
    });
  }

  formatStatus(status: DiTaskStatus): string {
    return formatTaskStatusLabel(status);
  }

  onAddTask(): void {
    if (this.taskForm.invalid) return;
    const { title, description } = this.taskForm.getRawValue();
    this.tasksService.addTask(title.trim(), description.trim());
    this.taskForm.reset({ title: '', description: '' });
    this.emitTelemetry(
      'Service Injection & Service-in-Service',
      `TasksService.addTask() aggiorna il signal privato e invoca LoggingService.log() iniettato via inject().`,
      `${SNAPSHOT_ROOT}/tasks/tasks.service.ts`,
    );
  }

  onFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as DiTaskFilter;
    this.selectedFilter.set(value);
    this.emitTelemetry(
      'computed() + InjectionToken TASK_STATUS_OPTIONS',
      `Filtro cambiato in "${value}": il signal computed() ricalcola la vista filtrata usando le opzioni fornite dal token.`,
      `${SNAPSHOT_ROOT}/tasks/tasks-list/tasks-list.component.ts`,
    );
  }

  onStatusChange(taskId: string, event: Event): void {
    const rawValue = (event.target as HTMLSelectElement).value;
    const nextStatus = mapOptionValueToTaskStatus(rawValue);
    this.tasksService.updateTaskStatus(taskId, nextStatus);
    this.emitTelemetry(
      'updateTaskStatus() + LoggingService',
      `Stato aggiornato a ${nextStatus} in modo immutabile tramite signal.update() con tracciamento nel LoggingService.`,
      `${SNAPSHOT_ROOT}/tasks/tasks-list/task-item/task-item.component.ts`,
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    const total = this.tasksService.allTasks().length;
    const visible = this.filteredTasks().length;
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Task visibili / totali', value: `${visible} / ${total}` },
        { label: 'Filtro attivo', value: this.selectedFilter() },
      ],
    });
  }
}
