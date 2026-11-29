import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  Pipe,
  PipeTransform,
  signal,
} from '@angular/core';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  formatTemperature,
  INITIAL_CITY_TEMPERATURES,
  INITIAL_HISTORIC_TEMPERATURES,
  SortDirection,
  sortTemperatures,
  TemperatureUnit,
} from './pipes-demo.model';

@Pipe({
  name: 'liveTemp',
})
export class LiveTemperaturePipe implements PipeTransform {
  transform(
    value: string | number | null | undefined,
    inputType: TemperatureUnit,
    outputType?: TemperatureUnit,
  ): string {
    return formatTemperature(value, inputType, outputType);
  }
}

@Pipe({
  name: 'liveSort',
})
export class LiveSortPipe implements PipeTransform {
  transform(values: readonly number[], direction: SortDirection = 'asc'): number[] {
    return sortTemperatures(values, direction);
  }
}

const SNAPSHOT_ROOT = 'code-snapshots/08-pipes-deep-dive/06-finished/src/app';

@Component({
  selector: 'app-pipes-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, LiveIconComponent, LiveTemperaturePipe, LiveSortPipe],
  template: `
    <div class="bg-[#0F1B1D] text-slate-100 p-5 sm:p-7 space-y-6">
      <!-- Top Controls Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-teal-500/20">
        <div>
          <p class="text-[11px] font-mono uppercase tracking-wider text-teal-300">
            Custom Pipes · DatePipe · Transform Parametrized
          </p>
          <p class="text-xs text-slate-400 mt-0.5">
            Osserva <code class="text-teal-200">| temp:'cel':'fah'</code> e
            <code class="text-teal-200">| sort:'{{ sortDirection() }}'</code> in tempo reale
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-400">Unità output:</span>
          <div class="inline-flex rounded-lg bg-[#16292C] p-1 border border-teal-500/20">
            <button
              type="button"
              (click)="setOutputMode('course')"
              class="px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer"
              [class]="outputMode() === 'course' ? 'bg-teal-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'"
            >
              Corso
            </button>
            <button
              type="button"
              (click)="setOutputMode('cel')"
              class="px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer"
              [class]="outputMode() === 'cel' ? 'bg-teal-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'"
            >
              Tutti °C
            </button>
            <button
              type="button"
              (click)="setOutputMode('fah')"
              class="px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer"
              [class]="outputMode() === 'fah' ? 'bg-teal-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'"
            >
              Tutti °F
            </button>
          </div>
        </div>
      </div>

      <!-- Current Temperatures Card -->
      <article class="bg-[#16272A] border border-teal-500/25 rounded-xl p-5">
        <header class="flex items-center gap-3 pb-4 border-b border-teal-500/15">
          <div class="w-10 h-10 rounded-lg bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300">
            <app-live-icon name="device_thermostat" sizeClass="w-5 h-5" />
          </div>
          <div>
            <h3 class="font-display text-base font-bold text-white">Current Temperatures</h3>
            <p class="text-xs font-mono text-teal-200/80">{{ currentDate | date: 'medium' }}</p>
          </div>
        </header>

        <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          @for (item of cities; track item.id) {
            @let targetUnit = resolveOutputUnit(item.defaultOutputType);
            <div class="rounded-lg bg-[#0F1B1D] border border-teal-500/15 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-white">{{ item.city }}</p>
                <p class="text-[11px] font-mono text-slate-400 mt-0.5">
                  raw: {{ item.rawValue.toFixed(2) }} ({{ item.inputType }})
                  @if (targetUnit) {
                    → {{ targetUnit }}
                  }
                </p>
              </div>
              <span class="font-mono text-base font-bold text-teal-300 tabular-nums">
                {{ item.rawValue | liveTemp: item.inputType : targetUnit }}
              </span>
            </div>
          }
        </div>
      </article>

      <!-- Historic Temperatures Card -->
      <article class="bg-[#16272A] border border-teal-500/25 rounded-xl p-5">
        <header class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-teal-500/15">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <app-live-icon name="timeline" sizeClass="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-display text-base font-bold text-white">Historic Temperatures · Berlin</h3>
              <p class="text-xs text-slate-400">
                Clicca una temperatura per resettarla a <span class="font-mono text-teal-200">18.00 °C</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            (click)="toggleSortDirection()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/15 text-teal-200 border border-teal-400/30 hover:bg-teal-500/25 transition-colors cursor-pointer"
          >
            <app-live-icon name="swap_vert" />
            Ordine: {{ sortDirection() === 'asc' ? 'Crescente (asc)' : 'Decrescente (desc)' }}
          </button>
        </header>

        <ul class="mt-4 flex flex-wrap gap-2">
          @for (temperature of historicTemperatures() | liveSort: sortDirection(); track $index) {
            <li>
              <button
                type="button"
                (click)="resetHistoricReading(temperature)"
                class="px-3 py-1.5 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer border"
                [class]="
                  temperature === 18
                    ? 'bg-teal-500 text-slate-950 border-teal-300'
                    : 'bg-[#0F1B1D] text-teal-100 border-teal-500/20 hover:border-teal-400 hover:bg-[#1C3236]'
                "
              >
                {{ temperature | liveTemp: 'cel' : outputMode() === 'fah' ? 'fah' : 'cel' }}
              </button>
            </li>
          }
        </ul>
      </article>
    </div>
  `,
})
export class PipesLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly currentDate = new Date();
  readonly cities = INITIAL_CITY_TEMPERATURES;
  readonly historicTemperatures = signal<readonly number[]>([...INITIAL_HISTORIC_TEMPERATURES]);
  readonly sortDirection = signal<SortDirection>('asc');
  readonly outputMode = signal<'course' | TemperatureUnit>('course');
  readonly resetCount = signal<number>(0);

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.historicTemperatures.set([...INITIAL_HISTORIC_TEMPERATURES]);
        this.sortDirection.set('asc');
        this.outputMode.set('course');
        this.resetCount.set(0);
        this.emitTelemetry(
          'Reset dataset temperature',
          'Ripristinate le 15 rilevazioni storiche di Berlino e l’ordinamento ascendente.',
          `${SNAPSHOT_ROOT}/app.component.ts`,
        );
      }
    });
  }

  resolveOutputUnit(defaultOutput?: TemperatureUnit): TemperatureUnit | undefined {
    const mode = this.outputMode();
    return mode === 'course' ? defaultOutput : mode;
  }

  setOutputMode(mode: 'course' | TemperatureUnit): void {
    this.outputMode.set(mode);
    this.emitTelemetry(
      'TemperaturePipe (Pipe parametrizzata)',
      `Output impostato su "${mode === 'course' ? 'mix del corso (°C/°F)' : mode.toUpperCase()}": Angular ricalcola transform(value, inputType, outputType).`,
      `${SNAPSHOT_ROOT}/temperature.pipe.ts`,
    );
  }

  toggleSortDirection(): void {
    const next: SortDirection = this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.sortDirection.set(next);
    this.emitTelemetry(
      'SortPipe (Ordinamento reattivo)',
      `Direzione cambiata in "${next}": la pipe ordina una copia immutabile dell’array senza mutare lo stato sorgente.`,
      `${SNAPSHOT_ROOT}/sort.pipe.ts`,
    );
  }

  resetHistoricReading(clickedValue: number): void {
    const current = [...this.historicTemperatures()];
    const idx = current.indexOf(clickedValue);
    if (idx === -1) return;
    current[idx] = 18;
    this.historicTemperatures.set(current);
    this.resetCount.update((c) => c + 1);
    this.emitTelemetry(
      'Aggiornamento immutabile array + Pipe',
      `Rilevazione ${clickedValue}°C impostata a 18°C con nuova reference d’array: la SortPipe riordina istantaneamente la lista.`,
      `${SNAPSHOT_ROOT}/app.component.ts`,
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Ordinamento', value: this.sortDirection().toUpperCase() },
        { label: 'Valori resettati a 18°C', value: `${this.resetCount()}` },
      ],
    });
  }
}
