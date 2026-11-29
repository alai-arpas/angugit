import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { finalize, map, take, timer } from 'rxjs';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  computeOfferProgressPercent,
  computeOfferRemainingSeconds,
  OFFER_DURATION_SECONDS,
} from './defer-demo.model';

@Component({
  selector: 'app-offer-preview-deferred',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, LiveIconComponent],
  template: `
    <article class="rounded-xl bg-gradient-to-br from-[#2B1F11] to-[#1D150C] border border-amber-400/50 p-5 space-y-4">
      @if (!offerExpired()) {
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-mono uppercase tracking-wider text-amber-300">
              Chunk caricato on-demand via &#64;defer
            </p>
            <h4 class="font-display text-lg font-bold text-white mt-0.5">
              Special Offer!
            </h4>
            <p class="text-xs text-amber-100/85 mt-1">
              Act quick and save your spot for just <strong class="text-amber-300">$99.99</strong>!
            </p>
          </div>
          <button
            type="button"
            (click)="onClaimOffer()"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors cursor-pointer shrink-0"
          >
            <app-live-icon name="local_offer" />
            {{ claimed() ? 'Offerta visualizzata ✓' : 'View Offer' }}
          </button>
        </div>

        <div class="space-y-1.5">
          <div class="h-2 w-full rounded-full bg-amber-950 overflow-hidden border border-amber-500/20">
            <div
              class="h-full bg-amber-400 transition-all duration-500"
              [style.width.%]="(progressPercent$ | async) ?? 100"
            ></div>
          </div>
          <p class="text-xs font-mono text-amber-200 tabular-nums">
            Offer expires in {{ (remainingSeconds$ | async) ?? 30 }}s
          </p>
        </div>
      } @else {
        <div class="py-3 text-center space-y-1">
          <p class="font-display text-sm font-bold text-rose-300">
            Unfortunately, the offer expired!
          </p>
          <p class="text-xs text-slate-400">
            Usa "Ripristina dati iniziali" per riportare il blocco &#64;defer allo stato &#64;placeholder.
          </p>
        </div>
      }
    </article>
  `,
})
export class OfferPreviewDeferredComponent {
  readonly offerClaimed = output<void>();
  readonly offerExpired = signal(false);
  readonly claimed = signal(false);

  private readonly elapsed$ = timer(0, 1000).pipe(
    take(OFFER_DURATION_SECONDS + 1),
    finalize(() => this.offerExpired.set(true)),
  );

  readonly progressPercent$ = this.elapsed$.pipe(
    map((elapsed) => computeOfferProgressPercent(elapsed, OFFER_DURATION_SECONDS)),
  );

  readonly remainingSeconds$ = this.elapsed$.pipe(
    map((elapsed) => computeOfferRemainingSeconds(elapsed, OFFER_DURATION_SECONDS)),
  );

  onClaimOffer(): void {
    this.claimed.set(true);
    this.offerClaimed.emit();
  }
}
