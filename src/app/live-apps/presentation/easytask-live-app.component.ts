import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { EasyTaskLiveStore } from '../application/easytask-live.store';
import { NewEasyTaskInput } from '../domain/easytask.model';
import { EasyTaskCardComponent } from './easytask-card.component';
import { EasyTaskNewTaskDialogComponent } from './easytask-new-task-dialog.component';

@Component({
  selector: 'app-easytask-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, EasyTaskCardComponent, EasyTaskNewTaskDialogComponent],
  template: `
    <div
      data-testid="easytask-live-canvas"
      class="min-h-[580px] bg-[radial-gradient(circle_at_top_left,#181023,#0b0519)] text-[#c3b3d8] pb-10 px-4 sm:px-6"
    >
      <!-- Authentic EasyTask Header -->
      <header
        class="mx-auto max-w-[48rem] flex flex-col items-center gap-3 text-center bg-gradient-to-b from-[#2c0a4c] to-[#450d80] px-6 py-6 sm:py-7 rounded-b-xl shadow-[0_2px_12px_rgba(0,0,0,0.55)] mb-8"
      >
        <div
          aria-hidden="true"
          class="w-14 h-14 rounded-2xl bg-[#1f0737]/80 border border-white/15 flex items-center justify-center shadow-inner"
        >
          <svg
            viewBox="0 0 48 48"
            class="w-9 h-9"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="7" y="6" width="34" height="36" rx="6" fill="#9965dd" fill-opacity="0.22" stroke="#d5b8ff" stroke-width="2.5" />
            <path d="M15 18L18.5 21.5L24.5 15.5" stroke="#efe7f8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            <line x1="28" y1="18.5" x2="34.5" y2="18.5" stroke="#d5b8ff" stroke-width="2.5" stroke-linecap="round" />
            <path d="M15 29L18.5 32.5L24.5 26.5" stroke="#efe7f8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            <line x1="28" y1="29.5" x2="34.5" y2="29.5" stroke="#d5b8ff" stroke-width="2.5" stroke-linecap="round" />
          </svg>
        </div>
        <div>
          <h2 class="text-xl sm:text-2xl font-bold text-[#f3ecfc] tracking-tight">
            EasyTask
          </h2>
          <p class="mt-1 text-xs sm:text-sm text-[#d4c4e8] max-w-md text-balance">
            Enterprise-level task management without friction
          </p>
        </div>
      </header>

      <!-- Main Split: Users Sidebar + Tasks Panel -->
      <div class="mx-auto max-w-[48rem] grid grid-cols-1 md:grid-cols-[13.5rem_1fr] gap-6 sm:gap-8 items-start">
        <ul
          aria-label="Utenti EasyTask"
          class="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0 m-0 p-0 list-none"
        >
          @for (user of store.users; track user.id) {
            @let isActive = store.selectedUserId() === user.id;
            @let count = store.taskCountsByUser()[user.id] ?? 0;
            <li class="shrink-0">
              <app-easytask-card>
                <button
                  type="button"
                  (click)="store.selectUser(user.id)"
                  [attr.aria-pressed]="isActive"
                  class="w-full min-w-[10.5rem] flex items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e2ccff]"
                  [class]="
                    isActive
                      ? 'bg-[#9965dd] text-[#150722] font-semibold'
                      : 'bg-[#433352] text-[#dfd2ee] hover:bg-[#9965dd] hover:text-[#150722]'
                  "
                >
                  <span class="flex items-center gap-2.5 min-w-0">
                    @if (!failedAvatars()[user.id]) {
                      <img
                        [src]="user.avatarUrl"
                        [alt]="user.name"
                        referrerpolicy="no-referrer"
                        (error)="markAvatarFailed(user.id)"
                        class="w-8 h-8 rounded-full object-cover shadow-[0_1px_6px_rgba(0,0,0,0.35)] shrink-0 bg-[#2c0a4c]"
                      />
                    } @else {
                      <span
                        aria-hidden="true"
                        class="w-8 h-8 rounded-full bg-[#2c0a4c] text-[#f3ecfc] text-xs font-bold inline-flex items-center justify-center shrink-0"
                      >
                        {{ user.initials }}
                      </span>
                    }
                    <span class="text-xs sm:text-[13px] truncate">{{ user.name }}</span>
                  </span>
                  <span
                    class="font-mono text-[11px] tabular-nums shrink-0 opacity-80"
                    [attr.aria-label]="count + ' task'"
                  >
                    {{ count }}
                  </span>
                </button>
              </app-easytask-card>
            </li>
          }
        </ul>

        <!-- Right Panel: Selected User Tasks or Authentic Fallback -->
        @if (store.selectedUser(); as activeUser) {
          <section
            aria-labelledby="easytask-user-heading"
            class="rounded-lg bg-[#3a2c54] p-4 sm:p-5 shadow-md"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3
                id="easytask-user-heading"
                class="text-base sm:text-lg font-bold text-[#f3ecfc] text-balance"
              >
                {{ activeUser.name }}'s Tasks
              </h3>
              <button
                type="button"
                (click)="store.openAddTaskDialog()"
                class="px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded bg-[#9965dd] hover:bg-[#ad7ced] text-[#150722] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Add Task
              </button>
            </div>

            @if (store.selectedUserTasks().length === 0) {
              <div class="rounded-md border border-white/10 bg-[#2b1f40]/60 p-6 text-center">
                <p class="text-sm text-[#e0d3f0] font-medium">
                  No open tasks for {{ activeUser.name }} yet.
                </p>
                <p class="mt-1 text-xs text-[#bba8d4]">
                  Click "Add Task" above to create one and persist it to localStorage.
                </p>
              </div>
            } @else {
              <ul class="space-y-3.5 m-0 p-0 list-none">
                @for (task of store.selectedUserTasks(); track task.id) {
                  <li>
                    <app-easytask-card>
                      <article class="p-4 bg-[#bf9ee5] text-[#25113d]">
                        <h4 class="text-base font-bold text-[#1d0b33] leading-snug">
                          {{ task.title }}
                        </h4>
                        <time class="block mt-0.5 text-xs font-medium text-[#3c2c50]">
                          {{ task.dueDate | date: 'fullDate' }}
                        </time>
                        <p class="mt-2.5 text-sm text-[#25113d] leading-relaxed">
                          {{ task.summary }}
                        </p>
                        <div class="mt-3 flex justify-end">
                          <button
                            type="button"
                            (click)="store.completeTask(task.id)"
                            class="px-4 py-1.5 text-xs sm:text-sm font-medium rounded bg-[#380774] hover:bg-[#4c0d98] text-[#decdf2] shadow-xs transition-colors cursor-pointer"
                          >
                            Complete
                          </button>
                        </div>
                      </article>
                    </app-easytask-card>
                  </li>
                }
              </ul>
            }
          </section>
        } @else {
          <div class="rounded-lg border border-white/10 bg-[#241838]/75 p-6 sm:p-8">
            <p class="text-lg sm:text-xl font-bold text-[#f0e6fc]">
              Select a user to see their tasks!
            </p>
            <p class="mt-2 text-sm text-[#bba8d4] leading-relaxed">
              Scegli un membro del team nella colonna a sinistra per visualizzare le sue attività, aggiungerne di nuove o completarle con salvataggio automatico in <code class="font-mono text-xs text-[#e2ccff]">localStorage</code>.
            </p>
          </div>
        }
      </div>

      @if (store.isAddingTask() && store.selectedUser(); as activeUser) {
        <app-easytask-new-task-dialog
          [userName]="activeUser.name"
          (cancelled)="store.closeAddTaskDialog()"
          (created)="onCreateTask($event)"
        />
      }
    </div>
  `,
})
export class EasyTaskLiveAppComponent {
  readonly store = inject(EasyTaskLiveStore);
  readonly failedAvatars = signal<Record<string, boolean>>({});

  markAvatarFailed(userId: string): void {
    this.failedAvatars.update((current) => ({ ...current, [userId]: true }));
  }

  onCreateTask(input: NewEasyTaskInput): void {
    this.store.addTask(input);
  }
}
