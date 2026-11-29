import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  buildRoutedPath,
  INITIAL_ROUTED_TASKS,
  ROUTED_USERS,
  RoutedTask,
  RouteSortOrder,
  resolveSortedUserTasks,
  shouldBlockNavigationWithGuard,
  SimulatedRouteState,
} from './routed-tasks.model';

const SNAPSHOT_ROOT = 'code-snapshots/14-routing/17-fixes/src/app';

@Component({
  selector: 'app-routed-tasks-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, ReactiveFormsModule, LiveIconComponent],
  template: `
    <div class="bg-[#1B1427] text-purple-50 p-5 sm:p-7 space-y-5">
      <!-- Simulated Browser URL Bar + Resolved Title -->
      <div class="rounded-xl bg-[#120D1B] border border-purple-500/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <app-live-icon name="language" sizeClass="w-4 h-4 text-purple-400" />
          <span class="font-mono text-xs text-purple-200 truncate">
            https://easytask.local<strong class="text-amber-300">{{ currentUrl() }}</strong>
          </span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <span class="font-mono text-[11px] text-purple-300/80">
            title: "{{ resolvedTitle() }}"
          </span>
          <button
            type="button"
            (click)="navigateTo({ kind: 'not-found', attemptedPath: '/percorso-inesistente' })"
            class="px-2 py-1 rounded text-[11px] font-mono bg-purple-950/80 text-purple-200 border border-purple-500/30 hover:border-rose-400 cursor-pointer"
          >
            Testa 404 (**)
          </button>
        </div>
      </div>

      <!-- In-App canDeactivate Guard Confirmation Banner -->
      @if (pendingNavigation()) {
        <div
          role="alert"
          class="rounded-xl bg-amber-950/70 border border-amber-400/50 p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="flex items-start gap-2.5 text-xs text-amber-100">
            <app-live-icon name="shield" sizeClass="w-5 h-5 text-amber-300" />
            <div>
              <p class="font-semibold">Guardia canDeactivate (canLeaveEditPage) attivata!</p>
              <p class="text-amber-200/85 mt-0.5">
                Hai dati non salvati nel form New Task. Vuoi davvero lasciare questa rotta e perdere le modifiche?
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              (click)="cancelPendingNavigation()"
              class="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1B1427] text-purple-100 border border-purple-500/30 hover:bg-purple-900/40 cursor-pointer"
            >
              Resta su /tasks/new
            </button>
            <button
              type="button"
              (click)="confirmPendingNavigation()"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              Abbandona comunque
            </button>
          </div>
        </div>
      }

      <!-- Main Routed Split Layout -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        <!-- Users Sidebar (routerLink="/users/:userId") -->
        <nav aria-label="Utenti EasyTask Routing" class="md:col-span-4 space-y-2">
          <button
            type="button"
            (click)="navigateTo({ kind: 'no-task' })"
            class="w-full text-left px-3 py-2 rounded-lg text-xs font-mono border transition-colors cursor-pointer"
            [class]="routeState().kind === 'no-task' ? 'bg-purple-500 text-slate-950 border-purple-300 font-semibold' : 'bg-[#261D36] text-purple-200 border-purple-500/20 hover:border-purple-400'"
          >
            / (NoTaskComponent)
          </button>

          @for (user of users; track user.id) {
            @let isSelected = activeUserId() === user.id;
            <button
              type="button"
              (click)="navigateTo({ kind: 'user-tasks', userId: user.id, order: sortOrder() })"
              class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer"
              [class]="
                isSelected
                  ? 'bg-purple-500 text-slate-950 border-purple-300 font-semibold'
                  : 'bg-[#261D36] text-purple-100 border-purple-500/20 hover:border-purple-400'
              "
            >
              <img
                [src]="user.avatar"
                [alt]="user.name"
                referrerpolicy="no-referrer"
                class="w-8 h-8 rounded-full object-cover shrink-0 border border-white/20"
              />
              <div class="min-w-0">
                <p class="text-xs font-semibold truncate">{{ user.name }}</p>
                <p class="font-mono text-[10px] opacity-80">/users/{{ user.id }}/tasks</p>
              </div>
            </button>
          }
        </nav>

        <!-- Router Outlet Viewport -->
        <div class="md:col-span-8 rounded-xl bg-[#261D36] border border-purple-500/25 p-5 min-h-[260px]">
          @switch (routeState().kind) {
            @case ('no-task') {
              <div class="h-full flex flex-col items-center justify-center text-center py-8 space-y-2">
                <app-live-icon name="alt_route" sizeClass="w-8 h-8 text-purple-400" />
                <h4 class="font-display text-base font-bold text-white">NoTaskComponent</h4>
                <p class="text-xs text-purple-200/80 max-w-sm">
                  Seleziona un utente a sinistra per attivare la rotta annidata
                  <code class="text-amber-300">/users/:userId/tasks</code> con resolver e titolo dinamico.
                </p>
              </div>
            }

            @case ('not-found') {
              <div class="h-full flex flex-col items-center justify-center text-center py-8 space-y-3">
                <app-live-icon name="wrong_location" sizeClass="w-8 h-8 text-rose-400" />
                <h4 class="font-display text-base font-bold text-white">404 · NotFoundComponent</h4>
                <p class="text-xs text-purple-200/80">
                  La wildcard route <code class="text-rose-300">path: '**'</code> ha intercettato l’URL sconosciuto.
                </p>
                <button
                  type="button"
                  (click)="navigateTo({ kind: 'user-tasks', userId: 'u1', order: 'desc' })"
                  class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-500 text-slate-950 hover:bg-purple-400 cursor-pointer"
                >
                  Torna a /users/u1/tasks
                </button>
              </div>
            }

            @case ('user-tasks') {
              <div class="space-y-4">
                <header class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-purple-500/20">
                  <div>
                    <h4 class="font-display text-base font-bold text-white">
                      {{ activeUser()?.name }}’s Tasks
                    </h4>
                    <p class="text-[11px] font-mono text-purple-300">
                      queryParams: &#123; order: '{{ sortOrder() }}' &#125;
                    </p>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      (click)="toggleSortOrder()"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1B1427] text-purple-100 border border-purple-500/30 hover:border-purple-300 cursor-pointer"
                    >
                      <app-live-icon name="sort" />
                      Sort {{ sortOrder() === 'asc' ? 'Descending' : 'Ascending' }}
                    </button>
                    <button
                      type="button"
                      (click)="openNewTaskRoute()"
                      class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-500 text-slate-950 hover:bg-purple-400 cursor-pointer"
                    >
                      <app-live-icon name="add" />
                      Add Task
                    </button>
                  </div>
                </header>

                @if (resolvedTasks().length === 0) {
                  <p class="text-xs text-purple-200/75 py-6 text-center">
                    Nessun task per questo utente. Clicca "Add Task" per aprire la child route /tasks/new.
                  </p>
                } @else {
                  <ul class="space-y-2.5">
                    @for (task of resolvedTasks(); track task.id) {
                      <li class="rounded-xl bg-[#1B1427] border border-purple-500/20 p-3.5 flex items-start justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2">
                            <span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200">
                              {{ task.id }}
                            </span>
                            <h5 class="text-sm font-semibold text-white">{{ task.title }}</h5>
                          </div>
                          <p class="text-xs text-purple-200/80 mt-1">{{ task.summary }}</p>
                          <time class="block text-[11px] font-mono text-purple-300/70 mt-1.5">
                            Scadenza: {{ task.dueDate | date: 'mediumDate' }}
                          </time>
                        </div>
                        <button
                          type="button"
                          (click)="completeTask(task.id)"
                          class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/30 cursor-pointer shrink-0"
                        >
                          Complete
                        </button>
                      </li>
                    }
                  </ul>
                }
              </div>
            }

            @case ('new-task') {
              <form [formGroup]="newTaskForm" (ngSubmit)="submitNewTask()" class="space-y-4">
                <header class="pb-2 border-b border-purple-500/20">
                  <h4 class="font-display text-base font-bold text-white">
                    New Task · {{ activeUser()?.name }}
                  </h4>
                  <p class="text-[11px] text-amber-200/90 mt-0.5">
                    Scrivi qualcosa e prova a cambiare utente a sinistra per far scattare canDeactivate!
                  </p>
                </header>

                <div>
                  <label for="rt-title" class="block text-xs text-purple-200 mb-1">Titolo</label>
                  <input
                    id="rt-title"
                    type="text"
                    formControlName="title"
                    placeholder="Es. Aggiungere CanMatchFn"
                    class="w-full rounded-lg bg-[#1B1427] border border-purple-500/30 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-300"
                  />
                </div>

                <div>
                  <label for="rt-summary" class="block text-xs text-purple-200 mb-1">Descrizione</label>
                  <textarea
                    id="rt-summary"
                    rows="2"
                    formControlName="summary"
                    placeholder="Dettagli del task..."
                    class="w-full rounded-lg bg-[#1B1427] border border-purple-500/30 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-300"
                  ></textarea>
                </div>

                <div>
                  <label for="rt-date" class="block text-xs text-purple-200 mb-1">Scadenza</label>
                  <input
                    id="rt-date"
                    type="date"
                    formControlName="dueDate"
                    class="w-full rounded-lg bg-[#1B1427] border border-purple-500/30 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-300"
                  />
                </div>

                <div class="flex justify-end gap-2">
                  <button
                    type="button"
                    (click)="cancelNewTask()"
                    class="px-3 py-1.5 rounded-lg text-xs font-medium text-purple-200 border border-purple-500/30 hover:bg-purple-500/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    [disabled]="newTaskForm.invalid"
                    class="px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-500 text-slate-950 hover:bg-purple-400 disabled:opacity-40 cursor-pointer"
                  >
                    Create
                  </button>
                </div>
              </form>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class RoutedTasksLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly users = ROUTED_USERS;
  readonly tasks = signal<readonly RoutedTask[]>([...INITIAL_ROUTED_TASKS]);
  readonly routeState = signal<SimulatedRouteState>({
    kind: 'user-tasks',
    userId: 'u1',
    order: 'desc',
  });
  readonly pendingNavigation = signal<SimulatedRouteState | null>(null);

  readonly newTaskForm = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    summary: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    dueDate: new FormControl('2026-12-15', { nonNullable: true, validators: [Validators.required] }),
  });

  readonly currentUrl = computed(() => buildRoutedPath(this.routeState()));

  readonly activeUserId = computed(() => {
    const state = this.routeState();
    return state.kind === 'user-tasks' || state.kind === 'new-task' ? state.userId : null;
  });

  readonly activeUser = computed(
    () => this.users.find((u) => u.id === this.activeUserId()) ?? null,
  );

  readonly sortOrder = computed<RouteSortOrder>(() => {
    const state = this.routeState();
    return state.kind === 'user-tasks' ? state.order : 'desc';
  });

  readonly resolvedTasks = computed(() => {
    const uid = this.activeUserId();
    if (!uid) return [];
    return resolveSortedUserTasks(this.tasks(), uid, this.sortOrder());
  });

  readonly resolvedTitle = computed(() => {
    const state = this.routeState();
    if (state.kind === 'no-task') return 'No task selected';
    if (state.kind === 'not-found') return 'Not Found';
    const user = this.activeUser();
    return user ? `${user.name}'s Tasks` : 'EasyTask';
  });

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.tasks.set([...INITIAL_ROUTED_TASKS]);
        this.routeState.set({ kind: 'user-tasks', userId: 'u1', order: 'desc' });
        this.pendingNavigation.set(null);
        this.newTaskForm.reset({ title: '', summary: '', dueDate: '2026-12-15' });
        this.emitTelemetry(
          'Reset Angular Router Sandbox',
          'Rotta ripristinata su /users/u1/tasks?order=desc e task iniziali ricaricati.',
          `${SNAPSHOT_ROOT}/app.routes.ts`,
        );
      }
    });
  }

  navigateTo(target: SimulatedRouteState): void {
    const current = this.routeState();
    const raw = this.newTaskForm.getRawValue();
    const hasDraft = Boolean(raw.title.trim() || raw.summary.trim());

    if (shouldBlockNavigationWithGuard(current.kind === 'new-task', hasDraft, false)) {
      this.pendingNavigation.set(target);
      this.emitTelemetry(
        'CanDeactivateFn (canLeaveEditPage)',
        'Navigazione intercettata e sospesa: presenti dati non salvati in /tasks/new.',
        `${SNAPSHOT_ROOT}/tasks/new-task/new-task.component.ts`,
      );
      return;
    }

    this.applyNavigation(target);
  }

  cancelPendingNavigation(): void {
    this.pendingNavigation.set(null);
  }

  confirmPendingNavigation(): void {
    const target = this.pendingNavigation();
    this.pendingNavigation.set(null);
    this.newTaskForm.reset({ title: '', summary: '', dueDate: '2026-12-15' });
    if (target) {
      this.applyNavigation(target);
    }
  }

  toggleSortOrder(): void {
    const uid = this.activeUserId();
    if (!uid) return;
    const nextOrder: RouteSortOrder = this.sortOrder() === 'asc' ? 'desc' : 'asc';
    this.applyNavigation({ kind: 'user-tasks', userId: uid, order: nextOrder });
    this.emitTelemetry(
      'Query Params + ResolveFn (resolveUserTasks)',
      `Query param aggiornato a ?order=${nextOrder}: il resolver riordina i task dell’utente.`,
      `${SNAPSHOT_ROOT}/tasks/tasks.component.ts`,
    );
  }

  openNewTaskRoute(): void {
    const uid = this.activeUserId();
    if (!uid) return;
    this.applyNavigation({ kind: 'new-task', userId: uid });
  }

  cancelNewTask(): void {
    const uid = this.activeUserId() ?? 'u1';
    this.navigateTo({ kind: 'user-tasks', userId: uid, order: 'desc' });
  }

  submitNewTask(): void {
    if (this.newTaskForm.invalid) return;
    const uid = this.activeUserId();
    if (!uid) return;
    const { title, summary, dueDate } = this.newTaskForm.getRawValue();
    const nextId = `t${this.tasks().length + 1}`;
    this.tasks.update((prev) => [
      ...prev,
      { id: nextId, userId: uid, title: title.trim(), summary: summary.trim(), dueDate },
    ]);
    this.newTaskForm.reset({ title: '', summary: '', dueDate: '2026-12-15' });
    this.applyNavigation({ kind: 'user-tasks', userId: uid, order: 'desc' });
    this.emitTelemetry(
      'Router.navigate(..., { replaceUrl: true })',
      `Task "${title.trim()}" creato: canDeactivate consente l’uscita dopo submitted = true e naviga a /users/${uid}/tasks.`,
      `${SNAPSHOT_ROOT}/tasks/new-task/new-task.component.ts`,
    );
  }

  completeTask(taskId: string): void {
    this.tasks.update((prev) => prev.filter((t) => t.id !== taskId));
    this.emitTelemetry(
      'runGuardsAndResolvers: "always"',
      `Task ${taskId} completato: il resolver riesegue la query mantenendo l’URL coerente.`,
      `${SNAPSHOT_ROOT}/users/users.routes.ts`,
    );
  }

  private applyNavigation(target: SimulatedRouteState): void {
    this.routeState.set(target);
    const url = buildRoutedPath(target);
    const sourcePath =
      target.kind === 'not-found' || target.kind === 'no-task'
        ? `${SNAPSHOT_ROOT}/app.routes.ts`
        : `${SNAPSHOT_ROOT}/users/users.routes.ts`;

    this.emitTelemetry(
      target.kind === 'not-found'
        ? 'Wildcard Route (**)'
        : target.kind === 'new-task'
          ? 'Child Route + canDeactivate'
          : 'Nested Route + Route Resolver',
      `Rotta attiva: ${url} · Titolo risolto: "${this.resolvedTitle()}".`,
      sourcePath,
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'URL attiva', value: this.currentUrl() },
        { label: 'Task utente', value: `${this.resolvedTasks().length}` },
      ],
    });
  }
}
