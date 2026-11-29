import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import { OfferPreviewDeferredComponent } from './offer-preview-deferred.component';

const SNAPSHOT_ROOT = 'code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app';

@Component({
  selector: 'app-defer-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LiveIconComponent, OfferPreviewDeferredComponent],
  template: `
    <div class="bg-[#18141E] text-slate-100 p-5 sm:p-7 space-y-6">
      <!-- Welcome Sections (from welcome.component.html) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section class="rounded-xl bg-[#231D2C] border border-slate-700/80 p-4 space-y-2">
          <div class="flex items-center gap-2.5 text-amber-300">
            <app-live-icon name="laptop_mac" sizeClass="w-5 h-5" />
            <h3 class="font-display text-sm font-bold text-white">
              Build Web Apps With Angular!
            </h3>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Angular consente di strutturare applicazioni modulari e ridurre il bundle iniziale grazie al
            lazy loading per rotta e alle <strong>Deferrable Views (&#64;defer)</strong> a livello di template.
          </p>
        </section>

        <section class="rounded-xl bg-[#231D2C] border border-slate-700/80 p-4 space-y-2">
          <div class="flex items-center gap-2.5 text-amber-300">
            <app-live-icon name="bolt" sizeClass="w-5 h-5" />
            <h3 class="font-display text-sm font-bold text-white">
              Prefetch on Hover · Load on Interaction
            </h3>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">
            Passa il mouse sul blocco qui sotto per innescare <code>prefetch on hover</code>, poi cliccalo per
            attivare <code>&#64;defer (on interaction)</code> e montare il chunk reale di <code>OfferPreviewComponent</code>.
          </p>
        </section>
      </div>

      <!-- Real Angular @defer Block (epoch-keyed so Reset restores @placeholder) -->
      @for (epoch of [deferEpoch()]; track epoch) {
        <div class="space-y-3">
          <div class="flex items-center justify-between text-xs font-mono">
            <span class="text-amber-300">
              &#64;defer (on interaction(offerTrigger); prefetch on hover(offerTrigger))
            </span>
            <span
              class="px-2 py-0.5 rounded"
              [class]="deferredLoaded() ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'"
            >
              {{ deferredLoaded() ? 'Chunk caricato' : 'Placeholder attivo' }}
            </span>
          </div>

          <button
            #offerTrigger
            type="button"
            (mouseenter)="onHoverPrefetch()"
            (click)="onTriggerInteraction()"
            class="w-full rounded-xl border border-dashed border-amber-400/50 bg-[#241C14] hover:bg-[#2F2419] px-5 py-4 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
          >
            <div>
              <p class="text-sm font-semibold text-amber-200">
                We might have an offer... (Clicca qui per attivare &#64;defer)
              </p>
              <p class="text-xs text-slate-400 mt-0.5">
                Hover = prefetch del chunk JS in background · Click = render di &lt;app-offer-preview-deferred /&gt;
              </p>
            </div>
            <app-live-icon name="download_for_offline" sizeClass="w-5 h-5 text-amber-300" />
          </button>

          @defer (on interaction(offerTrigger); prefetch on hover(offerTrigger)) {
            <app-offer-preview-deferred (offerClaimed)="onOfferClaimed()" />
          } @placeholder {
            <div class="rounded-xl bg-[#1F1A27] border border-slate-700/70 px-4 py-3 text-xs text-slate-400 font-mono">
              &#64;placeholder → Il codice di OfferPreviewComponent non è ancora montato nel DOM.
            </div>
          } @loading (minimum 150ms) {
            <div class="rounded-xl bg-[#241C14] border border-amber-400/30 px-4 py-3 text-xs text-amber-200 font-mono">
              &#64;loading → Caricamento lazy del chunk OfferPreviewComponent in corso...
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DeferLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly deferEpoch = signal<number>(1);
  readonly prefetched = signal<boolean>(false);
  readonly deferredLoaded = signal<boolean>(false);

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.deferEpoch.update((n) => n + 1);
        this.prefetched.set(false);
        this.deferredLoaded.set(false);
        this.emitTelemetry(
          'Reset blocco @defer',
          'Il blocco @defer è stato rimontato nello stato iniziale @placeholder.',
          `${SNAPSHOT_ROOT}/welcome/welcome.component.html`,
        );
      }
    });
  }

  onHoverPrefetch(): void {
    if (this.prefetched() || this.deferredLoaded()) return;
    this.prefetched.set(true);
    this.emitTelemetry(
      'prefetch on hover',
      'Angular ha avviato il prefetch in background del chunk OfferPreview prima ancora del click.',
      `${SNAPSHOT_ROOT}/welcome/welcome.component.html`,
    );
  }

  onTriggerInteraction(): void {
    this.deferredLoaded.set(true);
    this.emitTelemetry(
      '@defer (on interaction)',
      'Interazione rilevata: il chunk lazy-loaded di OfferPreviewComponent è stato caricato e il timer RxJS è partito.',
      `${SNAPSHOT_ROOT}/offer-preview/offer-preview.component.ts`,
    );
  }

  onOfferClaimed(): void {
    this.emitTelemetry(
      'OfferPreviewComponent attivo',
      'Il componente caricato in modo differito gestisce eventi e timer RxJS in totale autonomia.',
      `${SNAPSHOT_ROOT}/offer-preview/offer-preview.component.html`,
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Prefetch chunk', value: this.prefetched() ? 'Eseguito' : 'In attesa' },
        { label: 'Stato @defer', value: this.deferredLoaded() ? 'Montato' : '@placeholder' },
      ],
    });
  }
}
