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
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  applyCdCycle,
  CdNodeCounts,
  CdNodeId,
  CdTriggerSource,
  ChangeDetectionMode,
  INITIAL_CD_COUNTS,
  sumCdChecks,
} from './change-detection-demo.model';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';

const SNAPSHOT_ROOT = 'code-snapshots/10-change-detection/08-zoneless/src/app';

@Component({
  selector: 'app-change-detection-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LiveIconComponent],
  template: `
    <div class="bg-[#181624] text-slate-100 p-5 sm:p-7 space-y-6">
      <!-- Mode Toggle Header -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-violet-400/20">
        <div>
          <h3 class="font-display text-base font-bold text-white">
            Making Sense of Change Detection
          </h3>
          <p class="text-xs text-slate-400 mt-0.5">
            Confronta quali nodi dell’albero vengono rivalutati con OnPush + Signals (Zoneless) rispetto a Default (Zone.js)
          </p>
        </div>

        <div class="inline-flex rounded-lg bg-[#232036] p-1 border border-violet-400/25">
          <button
            type="button"
            (click)="setMode('onpush-zoneless')"
            class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
            [class]="mode() === 'onpush-zoneless' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:text-white'"
          >
            OnPush + Zoneless
          </button>
          <button
            type="button"
            (click)="setMode('default-zonejs')"
            class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
            [class]="mode() === 'default-zonejs' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'"
          >
            Default (Zone.js)
          </button>
        </div>
      </div>

      <!-- Counter & Messages App Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Counter Component Branch -->
        <section
          class="rounded-xl p-4 border transition-colors space-y-4"
          [class]="isHighlighted('counter') ? 'bg-violet-950/50 border-violet-400' : 'bg-[#211E31] border-slate-700/80'"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-semibold text-violet-300">&lt;app-counter /&gt;</span>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 tabular-nums">
              check: {{ counts().counter }}
            </span>
          </div>

          <div class="flex items-center justify-center gap-4 py-2">
            <button
              type="button"
              (click)="decrement()"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-colors cursor-pointer"
            >
              <app-live-icon name="remove" />
              Decrement
            </button>
            <span class="font-mono text-2xl font-bold text-white tabular-nums min-w-[2.5rem] text-center">
              {{ count() }}
            </span>
            <button
              type="button"
              (click)="increment()"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-500 hover:bg-violet-400 text-white transition-colors cursor-pointer"
            >
              <app-live-icon name="add" />
              Increment
            </button>
          </div>

          <!-- Child InfoMessageComponent -->
          <div
            class="rounded-lg p-3 border transition-colors flex items-center justify-between gap-2"
            [class]="isHighlighted('info-message') ? 'bg-violet-900/40 border-violet-400' : 'bg-[#181624] border-slate-700'"
          >
            <div>
              <p class="font-mono text-[11px] text-slate-300">&lt;app-info-message /&gt;</p>
              <p class="text-[11px] text-slate-400 tabular-nums">check: {{ counts()['info-message'] }}</p>
            </div>
            <button
              type="button"
              (click)="triggerInfoLog()"
              class="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-violet-200 border border-slate-600 cursor-pointer"
            >
              onLog()
            </button>
          </div>

          <button
            type="button"
            (click)="triggerNoopTimer()"
            class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181624] hover:bg-slate-800 text-slate-300 border border-dashed border-slate-600 transition-colors cursor-pointer"
          >
            <app-live-icon name="timer" />
            Simula setTimeout() senza cambio di signal
          </button>
        </section>

        <!-- Messages Branch -->
        <section
          class="rounded-xl p-4 border transition-colors space-y-4"
          [class]="isHighlighted('messages') || isHighlighted('messages-list') ? 'bg-emerald-950/35 border-emerald-400' : 'bg-[#211E31] border-slate-700/80'"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-semibold text-emerald-300">&lt;app-messages /&gt;</span>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 tabular-nums">
              check: {{ counts().messages }}
            </span>
          </div>

          <!-- NewMessageComponent -->
          <form
            [formGroup]="messageForm"
            (ngSubmit)="addMessage()"
            class="rounded-lg p-3 border transition-colors space-y-2.5"
            [class]="isHighlighted('new-message') ? 'bg-emerald-950/40 border-emerald-400' : 'bg-[#181624] border-slate-700'"
          >
            <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>&lt;app-new-message /&gt;</span>
              <span class="tabular-nums">check: {{ counts()['new-message'] }}</span>
            </div>
            <div class="flex gap-2">
              <input
                type="text"
                formControlName="text"
                aria-label="Nuovo messaggio"
                placeholder="Scrivi un messaggio..."
                class="flex-1 min-w-0 rounded-lg bg-[#211E31] border border-slate-600 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                [disabled]="messageForm.invalid"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-400 text-slate-950 hover:bg-emerald-300 disabled:opacity-40 cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>

          <!-- MessagesListComponent -->
          <div
            class="rounded-lg p-3 border transition-colors space-y-2"
            [class]="isHighlighted('messages-list') ? 'bg-emerald-950/40 border-emerald-400' : 'bg-[#181624] border-slate-700'"
          >
            <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>&lt;app-messages-list /&gt;</span>
              <span class="tabular-nums">check: {{ counts()['messages-list'] }}</span>
            </div>
            <ul class="space-y-1 text-xs text-slate-200 max-h-28 overflow-y-auto">
              @for (msg of messages(); track $index) {
                <li class="px-2.5 py-1.5 rounded bg-[#211E31] border border-slate-700/60">
                  {{ msg }}
                </li>
              }
            </ul>
          </div>
        </section>
      </div>

      <!-- Visual Evaluation Summary Strip -->
      <div class="rounded-xl bg-[#110F1A] border border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-slate-400">Ultimo ciclo CD:</span>
          @if (lastEvaluated().length === 0) {
            <span class="font-mono text-emerald-300 font-semibold">
              0 componenti rivalutati (timer ignorato da Zoneless!)
            </span>
          } @else {
            @for (node of lastEvaluated(); track node) {
              <span class="font-mono px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 border border-violet-400/30">
                {{ node }}
              </span>
            }
          }
        </div>
        <span class="font-mono text-slate-400 tabular-nums">
          Check totali albero: <strong class="text-white">{{ totalChecks() }}</strong>
        </span>
      </div>
    </div>
  `,
})
export class ChangeDetectionLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly mode = signal<ChangeDetectionMode>('onpush-zoneless');
  readonly count = signal<number>(0);
  readonly messages = signal<readonly string[]>([
    'Signal aggiornato senza Zone.js',
    'OnPush isola il ramo Counter',
  ]);
  readonly counts = signal<CdNodeCounts>({ ...INITIAL_CD_COUNTS });
  readonly lastEvaluated = signal<readonly CdNodeId[]>(['app']);
  readonly totalChecks = computed(() => sumCdChecks(this.counts()));

  readonly messageForm = new FormGroup({
    text: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.mode.set('onpush-zoneless');
        this.count.set(0);
        this.messages.set([
          'Signal aggiornato senza Zone.js',
          'OnPush isola il ramo Counter',
        ]);
        this.counts.set({ ...INITIAL_CD_COUNTS });
        this.lastEvaluated.set(['app']);
        this.messageForm.reset({ text: '' });
        this.emitTelemetry(
          'Reset Change Detection Lab',
          'Contatori dei check ripristinati allo stato iniziale (1 check per nodo al bootstrap).',
          `${SNAPSHOT_ROOT}/app.component.html`,
        );
      }
    });
  }

  isHighlighted(node: CdNodeId): boolean {
    return this.lastEvaluated().includes(node);
  }

  setMode(nextMode: ChangeDetectionMode): void {
    this.mode.set(nextMode);
    this.counts.set({ ...INITIAL_CD_COUNTS });
    this.lastEvaluated.set([]);
    this.emitTelemetry(
      nextMode === 'onpush-zoneless' ? 'Modalità OnPush + Zoneless' : 'Modalità Default (Zone.js)',
      nextMode === 'onpush-zoneless'
        ? 'Solo i componenti che leggono il signal modificato vengono marcati per il refresh.'
        : 'Con Zone.js + Default, ogni evento browser o setTimeout scatena il check sull’intero albero.',
      `${SNAPSHOT_ROOT}/counter/counter.component.ts`,
    );
  }

  increment(): void {
    this.count.update((c) => c + 1);
    this.runCycle(
      'counter',
      'Signal count.update(+1)',
      'Aggiornamento locale nel CounterComponent.',
      `${SNAPSHOT_ROOT}/counter/counter.component.ts`,
    );
  }

  decrement(): void {
    this.count.update((c) => c - 1);
    this.runCycle(
      'counter',
      'Signal count.update(-1)',
      'Aggiornamento locale nel CounterComponent.',
      `${SNAPSHOT_ROOT}/counter/counter.component.ts`,
    );
  }

  triggerInfoLog(): void {
    this.runCycle(
      'info-log',
      'Click su InfoMessageComponent',
      'Evento click in un componente foglia OnPush.',
      `${SNAPSHOT_ROOT}/info-message/info-message.component.ts`,
    );
  }

  triggerNoopTimer(): void {
    this.runCycle(
      'noop-timer',
      'setTimeout() asincrono',
      this.mode() === 'onpush-zoneless'
        ? 'In modalità Zoneless, un timer che non aggiorna alcun signal non provoca alcun ciclo di Change Detection.'
        : 'Con Zone.js (Default), la monkey-patch su setTimeout scatena comunque il check su tutti e 6 i componenti!',
      `${SNAPSHOT_ROOT}/counter/counter.component.ts`,
    );
  }

  addMessage(): void {
    if (this.messageForm.invalid) return;
    const text = this.messageForm.getRawValue().text.trim();
    if (!text) return;
    this.messages.update((prev) => [text, ...prev]);
    this.messageForm.reset({ text: '' });
    this.runCycle(
      'add-message',
      'MessagesService.addMessage() con Signal',
      'Solo NewMessage e MessagesList (che legge allMessages()) si aggiornano; Counter resta intatto.',
      `${SNAPSHOT_ROOT}/messages/messages.service.ts`,
    );
  }

  private runCycle(
    source: CdTriggerSource,
    pattern: string,
    detail: string,
    sourcePath: string,
  ): void {
    const { nextCounts, evaluated } = applyCdCycle(this.counts(), this.mode(), source);
    this.counts.set(nextCounts);
    this.lastEvaluated.set(evaluated);
    this.emitTelemetry(pattern, detail, sourcePath);
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        {
          label: 'Strategia',
          value: this.mode() === 'onpush-zoneless' ? 'OnPush + Zoneless' : 'Default (Zone.js)',
        },
        { label: 'Check totali albero', value: `${this.totalChecks()}` },
      ],
    });
  }
}
