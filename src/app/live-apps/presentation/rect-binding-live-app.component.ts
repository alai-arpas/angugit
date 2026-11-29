import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { LiveAppTelemetry } from '../domain/live-app-registry.model';
import {
  CHILD_RESET_RECT_SIZE,
  clampRectSize,
  computeRectArea,
  INITIAL_RECT_SIZE,
  MAX_RECT_HEIGHT,
  MAX_RECT_WIDTH,
  MIN_RECT_PX,
  RectSize,
} from '../domain/rect-binding.model';

@Component({
  selector: 'app-rect-model-child',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      data-testid="rect-interactive-box"
      (click)="onReset()"
      [style.width.px]="size().width"
      [style.height.px]="size().height"
      class="bg-[#e11d48] hover:bg-[#be123c] text-white rounded-sm shadow-lg transition-all duration-150 flex flex-col items-center justify-center gap-0.5 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4338CA]"
      aria-label="Rettangolo interattivo: clicca per eseguire size.set(200x100) dal figlio"
    >
      <span class="font-mono text-xs font-bold tabular-nums">
        {{ size().width }} × {{ size().height }}
      </span>
      <span class="text-[10px] opacity-90">Click → 200×100</span>
    </button>
  `,
})
export class RectModelChildComponent {
  size = model.required<RectSize>();
  readonly childResetTriggered = output<RectSize>();

  onReset(): void {
    this.size.set(CHILD_RESET_RECT_SIZE);
    this.childResetTriggered.emit(CHILD_RESET_RECT_SIZE);
  }
}

@Component({
  selector: 'app-rect-binding-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RectModelChildComponent],
  template: `
    <div
      data-testid="rect-live-canvas"
      class="min-h-[540px] bg-[#141720] text-slate-100 p-6 sm:p-8 flex flex-col justify-between gap-6"
    >
      <div class="mx-auto w-full max-w-2xl space-y-6">
        <div class="text-center">
          <p class="text-xs font-mono text-rose-300">
            &lt;app-rect [(size)]="rectSize" /&gt; · model.required()
          </p>
          <h2 class="mt-1 text-xl font-bold text-white">
            Custom Two-Way Binding Lab
          </h2>
          <p class="mt-1 text-xs sm:text-sm text-slate-300">
            Modifica Width o Height dal componente padre, oppure clicca il rettangolo rosso per aggiornare <code class="font-mono text-rose-200">size.set()</code> dal componente figlio.
          </p>
        </div>

        <!-- Parent Controls -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/5 border border-white/10 rounded-lg p-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <label for="rect-width-input" class="font-semibold text-slate-200">Width (px)</label>
              <span class="font-mono tabular-nums text-rose-300">{{ rectSize().width }} px</span>
            </div>
            <input
              id="rect-width-input"
              type="range"
              [min]="minPx"
              [max]="maxWidth"
              [value]="rectSize().width"
              (input)="onWidthInput($event)"
              class="w-full accent-[#e11d48] cursor-pointer"
            />
            <input
              type="number"
              aria-label="Width in pixel"
              [min]="minPx"
              [max]="maxWidth"
              [value]="rectSize().width"
              (input)="onWidthInput($event)"
              class="w-full rounded bg-slate-900/90 border border-white/15 px-3 py-1.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <label for="rect-height-input" class="font-semibold text-slate-200">Height (px)</label>
              <span class="font-mono tabular-nums text-rose-300">{{ rectSize().height }} px</span>
            </div>
            <input
              id="rect-height-input"
              type="range"
              [min]="minPx"
              [max]="maxHeight"
              [value]="rectSize().height"
              (input)="onHeightInput($event)"
              class="w-full accent-[#e11d48] cursor-pointer"
            />
            <input
              type="number"
              aria-label="Height in pixel"
              [min]="minPx"
              [max]="maxHeight"
              [value]="rectSize().height"
              (input)="onHeightInput($event)"
              class="w-full rounded bg-slate-900/90 border border-white/15 px-3 py-1.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
        </div>

        <!-- Stage hosting <app-rect [(size)]="rectSize" /> -->
        <div
          class="min-h-[340px] rounded-lg border border-dashed border-white/20 bg-slate-950/60 flex items-center justify-center p-6 overflow-auto"
        >
          <app-rect-model-child
            [(size)]="rectSize"
            (childResetTriggered)="onChildReset($event)"
          />
        </div>
      </div>
    </div>
  `,
})
export class RectBindingLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly minPx = MIN_RECT_PX;
  readonly maxWidth = MAX_RECT_WIDTH;
  readonly maxHeight = MAX_RECT_HEIGHT;

  readonly rectSize = signal<RectSize>(INITIAL_RECT_SIZE);
  readonly area = computed(() => computeRectArea(this.rectSize()));

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick !== this.lastReset) {
        this.lastReset = tick;
        this.rectSize.set(INITIAL_RECT_SIZE);
        this.emitTelemetry(
          'Ripristino dimensioni iniziali',
          'rectSize riportato a 100 × 100 px nel componente padre.',
          'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/app.component.ts',
        );
      }
    });
    this.emitTelemetry(
      'model.required() inizializzato',
      'Il padre passa rectSize (100 × 100) al figlio tramite sintassi banana-in-a-box [(size)].',
      'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts',
    );
  }

  onWidthInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    const next = clampRectSize(val, this.rectSize().height);
    this.rectSize.set(next);
    this.emitTelemetry(
      'Parent → Child ([size])',
      `Aggiornata larghezza dal padre a ${next.width}px: il Signal model() del figlio reagisce istantaneamente.`,
      'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/app.component.html',
    );
  }

  onHeightInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    const next = clampRectSize(this.rectSize().width, val);
    this.rectSize.set(next);
    this.emitTelemetry(
      'Parent → Child ([size])',
      `Aggiornata altezza dal padre a ${next.height}px: il Signal model() del figlio reagisce istantaneamente.`,
      'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/app.component.html',
    );
  }

  onChildReset(next: RectSize): void {
    this.emitTelemetry(
      'Child → Parent (size.set())',
      `RectComponent ha invocato this.size.set({ width: ${next.width}, height: ${next.height} }) aggiornando automaticamente gli input del padre!`,
      'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts',
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    const s = this.rectSize();
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Dimensioni', value: `${s.width} × ${s.height} px` },
        { label: 'Area', value: `${computeRectArea(s).toLocaleString('it-IT')} px²` },
      ],
    });
  }
}
