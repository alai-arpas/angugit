import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { filter, interval, map, Observable, Subscription } from 'rxjs';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import {
  appendEmissionLog,
  RxEmissionEntry,
  RxStreamSource,
  transformStreamTick,
} from './rxjs-demo.model';

const SNAPSHOT_ROOT = 'code-snapshots/11-rxjs/06-deep-dive/src/app';

@Component({
  selector: 'app-rxjs-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LiveIconComponent],
  template: `
    <div class="bg-[#1B1226] text-fuchsia-50 p-5 sm:p-7 space-y-6">
      <!-- Header -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-500/20">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 flex items-center justify-center text-fuchsia-300">
            <app-live-icon name="waves" sizeClass="w-5 h-5" />
          </div>
          <div>
            <h3 class="font-display text-base font-bold text-white">
              Understanding RxJS &amp; Observables
            </h3>
            <p class="text-xs text-fuchsia-200/75">
              Stream reattivi, <code class="text-fuchsia-300">toObservable()</code>,
              <code class="text-fuchsia-300">toSignal()</code> e Custom Observable con <code class="text-fuchsia-300">DestroyRef</code>
            </p>
          </div>
        </div>
      </div>

      <!-- 3 Interactive RxJS Stream Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- 1. Signal -> Observable (toObservable) -->
        <article class="rounded-xl bg-[#261936] border border-fuchsia-500/25 p-4 flex flex-col justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] text-fuchsia-300">toObservable(clickCount)</p>
            <h4 class="text-sm font-semibold text-white mt-1">Signal → Observable</h4>
            <p class="text-xs text-slate-300 mt-1">
              Ogni click aggiorna il signal e notifica lo stream <code class="text-fuchsia-200">clickCount$</code>.
            </p>
          </div>

          <div class="flex items-center justify-between gap-3 pt-2 border-t border-fuchsia-500/15">
            <span class="font-mono text-2xl font-bold text-white tabular-nums">
              {{ clickCount() }}
            </span>
            <button
              type="button"
              (click)="onClick()"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 transition-colors cursor-pointer"
            >
              <app-live-icon name="ads_click" />
              Click
            </button>
          </div>
        </article>

        <!-- 2. Observable -> Signal (toSignal + pipe(map)) -->
        <article class="rounded-xl bg-[#261936] border border-fuchsia-500/25 p-4 flex flex-col justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] text-cyan-300">toSignal(interval$.pipe(map))</p>
            <h4 class="text-sm font-semibold text-white mt-1">Observable → Signal</h4>
            <p class="text-xs text-slate-300 mt-1">
              Operatore <code class="text-cyan-200">map(v =&gt; v * 2)</code> convertito in signal reattivo.
            </p>
          </div>

          <div class="flex items-center justify-between gap-3 pt-2 border-t border-fuchsia-500/15">
            <div>
              <span class="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                {{ intervalSignal() }}
              </span>
              <span class="block text-[10px] font-mono text-slate-400">
                {{ intervalRunning() ? 'Attivo (1s)' : 'In pausa' }}
              </span>
            </div>
            <button
              type="button"
              (click)="toggleInterval()"
              class="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              [class]="
                intervalRunning()
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500/30'
                  : 'bg-cyan-400 text-slate-950 border-cyan-300 hover:bg-cyan-300'
              "
            >
              <app-live-icon [name]="intervalRunning() ? 'pause' : 'play_arrow'" />
              {{ intervalRunning() ? 'Pausa' : 'Avvia' }}
            </button>
          </div>
        </article>

        <!-- 3. Custom Observable (next + complete) -->
        <article class="rounded-xl bg-[#261936] border border-fuchsia-500/25 p-4 flex flex-col justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] text-amber-300">new Observable(subscriber)</p>
            <h4 class="text-sm font-semibold text-white mt-1">Custom Observable</h4>
            <p class="text-xs text-slate-300 mt-1">
              Emette 4 valori ogni 1s e poi invoca <code class="text-amber-200">subscriber.complete()</code>.
            </p>
          </div>

          <div class="flex items-center justify-between gap-3 pt-2 border-t border-fuchsia-500/15">
            <span class="font-mono text-xs font-semibold" [class]="customStatus() === 'COMPLETED!' ? 'text-emerald-300' : 'text-amber-200'">
              {{ customStatus() }}
            </span>
            <button
              type="button"
              (click)="runCustomObservable()"
              class="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors cursor-pointer"
            >
              <app-live-icon name="replay" />
              Esegui
            </button>
          </div>
        </article>
      </div>

      <!-- Live Stream Emission Log -->
      <div class="rounded-xl bg-[#130C1B] border border-fuchsia-500/20 p-4">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2 text-xs font-mono text-fuchsia-300">
            <app-live-icon name="stream" />
            <span>Timeline Emissioni Stream (next / complete)</span>
          </div>
          <span class="text-[11px] font-mono text-slate-400 tabular-nums">
            {{ emissionLog().length }} eventi recenti
          </span>
        </div>

        @if (emissionLog().length === 0) {
          <p class="text-xs text-slate-400 font-mono">
            Clicca "Click", "Avvia" o "Esegui" per osservare gli stream RxJS emettere valori.
          </p>
        } @else {
          <ul class="space-y-1.5 font-mono text-xs">
            @for (entry of emissionLog(); track entry.id) {
              <li class="flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg bg-[#1F152C] border border-fuchsia-500/15">
                <div class="flex items-center gap-2 min-w-0">
                  <span
                    class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                    [class]="
                      entry.kind === 'complete'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : entry.source === 'clickCount$'
                          ? 'bg-fuchsia-500/20 text-fuchsia-200'
                          : entry.source === 'interval$'
                            ? 'bg-cyan-500/20 text-cyan-200'
                            : 'bg-amber-500/20 text-amber-200'
                    "
                  >
                    {{ entry.source }}
                  </span>
                  <span class="text-slate-200 truncate">{{ entry.payload }}</span>
                </div>
                <span class="text-[10px] text-slate-400 shrink-0 tabular-nums">{{ entry.timestamp }}</span>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class RxjsLiveAppComponent implements OnInit {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  private readonly destroyRef = inject(DestroyRef);

  readonly clickCount = signal<number>(0);
  readonly clickCount$ = toObservable(this.clickCount);
  readonly intervalRunning = signal<boolean>(false);

  private readonly intervalSource$ = interval(1000).pipe(
    filter(() => this.intervalRunning()),
    map((tick) => transformStreamTick(tick + 1, 2)),
  );
  readonly intervalSignal = toSignal(this.intervalSource$, { initialValue: 0 });

  readonly customStatus = signal<string>('Pronto (0/4)');
  readonly emissionLog = signal<readonly RxEmissionEntry[]>([]);

  private customSub: Subscription | null = null;
  private nextEntryId = 1;
  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.intervalRunning.set(false);
        this.stopCustomSub();
        this.clickCount.set(0);
        this.customStatus.set('Pronto (0/4)');
        this.emissionLog.set([]);
        this.emitTelemetry(
          'Reset RxJS Sandbox',
          'Stream messi in pausa e contatori azzerati in sicurezza senza memory leak.',
        );
      }
    });
  }

  ngOnInit(): void {
    const clickSub = this.clickCount$.subscribe({
      next: (val) => {
        if (val > 0) {
          this.pushLog('clickCount$', 'next', `Clicked button ${val} times.`);
        }
      },
    });

    const intervalLogSub = this.intervalSource$.subscribe({
      next: (val) => {
        this.pushLog('interval$', 'next', `interval$.pipe(map(v => v * 2)) → ${val}`);
      },
    });

    this.destroyRef.onDestroy(() => {
      clickSub.unsubscribe();
      intervalLogSub.unsubscribe();
      this.stopCustomSub();
    });
  }

  onClick(): void {
    this.clickCount.update((c) => c + 1);
    this.emitTelemetry(
      'toObservable(clickCount)',
      `Il signal clickCount (${this.clickCount()}) è stato convertito in Observable e notificato ai subscriber.`,
    );
  }

  toggleInterval(): void {
    const next = !this.intervalRunning();
    this.intervalRunning.set(next);
    this.emitTelemetry(
      'toSignal(interval$.pipe(map))',
      next
        ? 'Stream interval(1000) attivo: ogni tick passa attraverso map(v => v * 2) e aggiorna intervalSignal.'
        : 'Stream interval(1000) messo in pausa.',
    );
  }

  runCustomObservable(): void {
    this.stopCustomSub();
    this.customStatus.set('In corso (0/4)...');

    const customInterval$ = new Observable<{ message: string; step: number }>((subscriber) => {
      let timesExecuted = 0;
      const handle = setInterval(() => {
        if (timesExecuted >= 4) {
          clearInterval(handle);
          subscriber.complete();
          return;
        }
        timesExecuted += 1;
        subscriber.next({ message: `New value #${timesExecuted}`, step: timesExecuted });
      }, 900);

      return () => clearInterval(handle);
    });

    this.customSub = customInterval$.subscribe({
      next: (val) => {
        this.customStatus.set(`Emesso ${val.step}/4`);
        this.pushLog('customInterval$', 'next', val.message);
      },
      complete: () => {
        this.customStatus.set('COMPLETED!');
        this.pushLog('customInterval$', 'complete', 'COMPLETED! Stream terminato.');
        this.emitTelemetry(
          'Custom Observable complete()',
          'Il customInterval$ ha emesso 4 valori e invocato subscriber.complete() chiudendo il timer.',
        );
      },
    });

    this.emitTelemetry(
      'new Observable(subscriber)',
      'Sottoscrizione avviata su customInterval$: emette 4 eventi next() e termina con complete().',
    );
  }

  private stopCustomSub(): void {
    if (this.customSub) {
      this.customSub.unsubscribe();
      this.customSub = null;
    }
  }

  private pushLog(source: RxStreamSource, kind: 'next' | 'complete', payload: string): void {
    const timestamp = new Date().toLocaleTimeString('it-IT');
    const entry: RxEmissionEntry = {
      id: this.nextEntryId++,
      source,
      kind,
      payload,
      timestamp,
    };
    this.emissionLog.update((prev) => appendEmissionLog(prev, entry, 8));
  }

  private emitTelemetry(pattern: string, detail: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath: `${SNAPSHOT_ROOT}/app.component.ts`,
      stats: [
        { label: 'clickCount()', value: `${this.clickCount()}` },
        { label: 'intervalSignal()', value: `${this.intervalSignal()}` },
      ],
    });
  }
}
