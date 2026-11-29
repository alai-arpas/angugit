import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NewEasyTaskInput } from '../domain/easytask.model';

@Component({
  selector: 'app-easytask-new-task-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  host: {
    '(document:keydown.escape)': 'onCancel()',
  },
  template: `
    <div
      class="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
      (click)="onCancel()"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="easytask-dialog-title"
        class="w-full max-w-md rounded-lg bg-[#433352] text-[#d0c2e1] shadow-2xl p-6 sm:p-7"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-baseline justify-between gap-3 mb-4">
          <h2 id="easytask-dialog-title" class="text-lg font-bold text-[#efe7f8]">
            Add Task
          </h2>
          <span class="text-xs text-[#c3b3d8] truncate">{{ userName() }}</span>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label for="easytask-title" class="block text-xs font-semibold text-[#c9b7df] mb-1">
              Title
            </label>
            <input
              id="easytask-title"
              type="text"
              formControlName="title"
              placeholder="e.g. Build Signal-based card"
              class="w-full rounded px-3 py-2 text-sm text-[#1b0d2d] bg-[#e5daf3] border border-[#ab9ac0] placeholder:text-[#6b5982] focus:outline-none focus:ring-2 focus:ring-[#b78bf0]"
            />
            @if (form.controls.title.touched && form.controls.title.invalid) {
              <p class="mt-1 text-xs text-rose-300">Inserisci un titolo per il task.</p>
            }
          </div>

          <div>
            <label for="easytask-summary" class="block text-xs font-semibold text-[#c9b7df] mb-1">
              Summary
            </label>
            <textarea
              id="easytask-summary"
              rows="4"
              formControlName="summary"
              placeholder="Describe what needs to be done..."
              class="w-full rounded px-3 py-2 text-sm text-[#1b0d2d] bg-[#e5daf3] border border-[#ab9ac0] placeholder:text-[#6b5982] focus:outline-none focus:ring-2 focus:ring-[#b78bf0]"
            ></textarea>
          </div>

          <div>
            <label for="easytask-due-date" class="block text-xs font-semibold text-[#c9b7df] mb-1">
              Due Date
            </label>
            <input
              id="easytask-due-date"
              type="date"
              formControlName="dueDate"
              class="w-full rounded px-3 py-2 text-sm text-[#1b0d2d] bg-[#e5daf3] border border-[#ab9ac0] focus:outline-none focus:ring-2 focus:ring-[#b78bf0]"
            />
            @if (form.controls.dueDate.touched && form.controls.dueDate.invalid) {
              <p class="mt-1 text-xs text-rose-300">Seleziona una data di scadenza.</p>
            }
          </div>

          <div class="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              (click)="onCancel()"
              class="px-4 py-2 text-sm font-medium rounded text-[#d0c2e1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-5 py-2 text-sm font-semibold rounded bg-[#9c73ca] hover:bg-[#895cce] text-[#150722] shadow-sm transition-colors cursor-pointer"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class EasyTaskNewTaskDialogComponent {
  readonly userName = input.required<string>();
  readonly cancelled = output<void>();
  readonly created = output<NewEasyTaskInput>();

  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    summary: new FormControl('', { nonNullable: true }),
    dueDate: new FormControl(this.defaultDueDate(), {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  onCancel(): void {
    this.cancelled.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    if (!raw.title.trim()) {
      this.form.controls.title.setErrors({ required: true });
      this.form.controls.title.markAsTouched();
      return;
    }
    this.created.emit({
      title: raw.title,
      summary: raw.summary,
      dueDate: raw.dueDate,
    });
  }

  private defaultDueDate(): string {
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return nextWeek.toISOString().slice(0, 10);
  }
}
