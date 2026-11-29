import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AnnualInvestmentResult,
  calculateInvestmentResults,
  DEFAULT_INVESTMENT_INPUT,
} from '../domain/investment-calculator.model';
import { LiveAppTelemetry } from '../domain/live-app-registry.model';

@Component({
  selector: 'app-investment-calculator-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, ReactiveFormsModule],
  template: `
    <div
      data-testid="investment-live-canvas"
      class="min-h-[580px] bg-[radial-gradient(#303b37,#1a1f1d)] text-[#e1eeeb] py-8 px-4 sm:px-6"
    >
      <!-- Authentic Investment Calculator Header -->
      <header class="text-center mb-7">
        <div
          aria-hidden="true"
          class="mx-auto w-14 h-14 rounded-2xl bg-[#1f2c27] border border-[#76c0ae]/30 flex items-center justify-center shadow-md mb-3"
        >
          <svg viewBox="0 0 48 48" class="w-9 h-9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 11H30L27 17H21L18 11Z" fill="#83e6c0" fill-opacity="0.25" stroke="#83e6c0" stroke-width="2.2" stroke-linejoin="round" />
            <path d="M13 28C13 21 17 17 24 17C31 17 35 21 35 28C35 35 31 39 24 39C17 39 13 35 13 28Z" fill="#2b996d" fill-opacity="0.3" stroke="#83e6c0" stroke-width="2.2" />
            <path d="M24 22V34M27 25C27 23.8 25.7 23 24 23C22.3 23 21 23.8 21 25C21 26.2 22.3 27 24 27.5C25.7 28 27 28.8 27 30C27 31.2 25.7 32 24 32C22.3 32 21 31.2 21 30" stroke="#e1eeeb" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>
        <h2 class="text-xl sm:text-2xl font-bold text-[#e8f5f1] tracking-tight">
          Investment Calculator
        </h2>
      </header>

      <!-- User Input Form -->
      <form
        [formGroup]="form"
        (ngSubmit)="onCalculate()"
        class="mx-auto max-w-[32rem] rounded-lg bg-gradient-to-b from-[#307e6c] to-[#2b996d] p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.45)] space-y-4"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              for="inv-initial"
              class="block text-[11px] font-bold tracking-wide text-[#d4f4e7] mb-1"
            >
              Initial Investment ($)
            </label>
            <input
              id="inv-initial"
              type="number"
              min="0"
              formControlName="initialInvestment"
              class="w-full rounded border border-[#76c0ae] bg-transparent px-3 py-2 text-sm font-mono tabular-nums text-[#e8f5f1] focus:outline-none focus:ring-2 focus:ring-[#83e6c0]"
            />
          </div>
          <div>
            <label
              for="inv-annual"
              class="block text-[11px] font-bold tracking-wide text-[#d4f4e7] mb-1"
            >
              Annual Investment ($)
            </label>
            <input
              id="inv-annual"
              type="number"
              min="0"
              formControlName="annualInvestment"
              class="w-full rounded border border-[#76c0ae] bg-transparent px-3 py-2 text-sm font-mono tabular-nums text-[#e8f5f1] focus:outline-none focus:ring-2 focus:ring-[#83e6c0]"
            />
          </div>
          <div>
            <label
              for="inv-return"
              class="block text-[11px] font-bold tracking-wide text-[#d4f4e7] mb-1"
            >
              Expected Return (%)
            </label>
            <input
              id="inv-return"
              type="number"
              step="0.5"
              formControlName="expectedReturn"
              class="w-full rounded border border-[#76c0ae] bg-transparent px-3 py-2 text-sm font-mono tabular-nums text-[#e8f5f1] focus:outline-none focus:ring-2 focus:ring-[#83e6c0]"
            />
          </div>
          <div>
            <label
              for="inv-duration"
              class="block text-[11px] font-bold tracking-wide text-[#d4f4e7] mb-1"
            >
              Duration (Years)
            </label>
            <input
              id="inv-duration"
              type="number"
              min="1"
              max="60"
              formControlName="duration"
              class="w-full rounded border border-[#76c0ae] bg-transparent px-3 py-2 text-sm font-mono tabular-nums text-[#e8f5f1] focus:outline-none focus:ring-2 focus:ring-[#83e6c0]"
            />
          </div>
        </div>

        <button
          type="submit"
          class="w-full py-2.5 rounded border border-[#76c0ae] bg-[#83e6c0] hover:bg-[#aaf1d6] text-[#1a1f1d] text-sm font-bold tracking-wide transition-colors cursor-pointer"
        >
          Calculate
        </button>
      </form>

      <!-- Results Table -->
      <div class="mx-auto max-w-[46rem] mt-8">
        @if (!results()) {
          <p class="text-center text-sm text-[#b9d4cb]">
            Please enter some values and press "Calculate".
          </p>
        } @else if (results()!.length === 0) {
          <p class="text-center text-sm text-rose-300">
            Inserisci una durata valida (1–60 anni) e importi non negativi.
          </p>
        } @else {
          <div class="overflow-x-auto rounded-lg border border-white/10 bg-[#18211e]/80">
            <table class="w-full text-right border-collapse">
              <thead>
                <tr class="border-b border-white/10 text-xs text-[#83e6c0]">
                  <th class="px-3 py-2.5 text-left font-semibold">Year</th>
                  <th class="px-3 py-2.5 font-semibold">Investment Value</th>
                  <th class="px-3 py-2.5 font-semibold">Interest (Year)</th>
                  <th class="px-3 py-2.5 font-semibold">Total Interest</th>
                  <th class="px-3 py-2.5 font-semibold">Invested Capital</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5 font-mono text-xs sm:text-[13px] tabular-nums text-[#d8ebe5]">
                @for (row of results()!; track row.year) {
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="px-3 py-2 text-left text-[#83e6c0] font-semibold">{{ row.year }}</td>
                    <td class="px-3 py-2">{{ row.valueEndOfYear | currency }}</td>
                    <td class="px-3 py-2">{{ row.interest | currency }}</td>
                    <td class="px-3 py-2">{{ row.totalInterest | currency }}</td>
                    <td class="px-3 py-2">{{ row.totalAmountInvested | currency }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class InvestmentCalculatorLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly results = signal<AnnualInvestmentResult[] | null>(null);

  readonly form = new FormGroup({
    initialInvestment: new FormControl(DEFAULT_INVESTMENT_INPUT.initialInvestment, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    annualInvestment: new FormControl(DEFAULT_INVESTMENT_INPUT.annualInvestment, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    expectedReturn: new FormControl(DEFAULT_INVESTMENT_INPUT.expectedReturn, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    duration: new FormControl(DEFAULT_INVESTMENT_INPUT.duration, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(60)],
    }),
  });

  private lastHandledReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick !== this.lastHandledReset) {
        this.lastHandledReset = tick;
        this.resetState();
      }
    });
    this.emitTelemetry(
      'Signal resultData = undefined',
      'Nessun calcolo eseguito: Angular mostra il messaggio iniziale del ramo @if (!results()).',
      'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/investment-results/investment-results.component.html',
    );
  }

  onCalculate(): void {
    const raw = this.form.getRawValue();
    const computedRows = calculateInvestmentResults({
      initialInvestment: Number(raw.initialInvestment),
      annualInvestment: Number(raw.annualInvestment),
      expectedReturn: Number(raw.expectedReturn),
      duration: Number(raw.duration),
    });
    this.results.set(computedRows);
    const last = computedRows[computedRows.length - 1];
    this.emitTelemetry(
      'InvestmentService.calculateInvestmentResults()',
      last
        ? `Calcolati ${computedRows.length} anni: valore finale $${Math.round(last.valueEndOfYear).toLocaleString('en-US')} (interessi totali $${Math.round(last.totalInterest).toLocaleString('en-US')}).`
        : 'Validazione input fallita: nessun risultato calcolato.',
      'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/investment.service.ts',
    );
  }

  private resetState(): void {
    this.form.reset(DEFAULT_INVESTMENT_INPUT);
    this.results.set(null);
    this.emitTelemetry(
      'Ripristino parametri iniziali',
      'Form riportato ai valori predefiniti ($10,000 iniziali, $1,200/anno, 6%, 10 anni).',
      'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/user-input/user-input.component.ts',
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    const rows = this.results();
    const last = rows && rows.length > 0 ? rows[rows.length - 1] : null;
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Anni calcolati', value: rows ? `${rows.length} anni` : 'In attesa' },
        {
          label: 'Valore finale',
          value: last ? `$${Math.round(last.valueEndOfYear).toLocaleString('en-US')}` : '—',
        },
      ],
    });
  }
}
