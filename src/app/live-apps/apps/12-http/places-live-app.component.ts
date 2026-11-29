import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  addPlaceOptimistically,
  DEMO_PLACES,
  DemoPlace,
  HttpInterceptorLogEntry,
  INITIAL_USER_PLACE_IDS,
  removePlaceOptimistically,
} from './places-demo.model';

const SNAPSHOT_ROOT = 'code-snapshots/12-http/12-interceptors/src/app';

@Component({
  selector: 'app-places-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LiveIconComponent],
  template: `
    <div class="bg-[#0F172A] text-slate-100 p-5 sm:p-7 space-y-6">
      <!-- Header & Error Simulation Control -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-cyan-500/20">
        <div>
          <h3 class="font-display text-lg font-bold tracking-wide text-cyan-100">
            PlacePicker
          </h3>
          <p class="text-xs text-slate-400">
            Clicca una destinazione per salvarla o rimuoverla con Optimistic UI + Rollback automatico
          </p>
        </div>

        <button
          type="button"
          (click)="toggleSimulateError()"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
          [class]="
            simulateError()
              ? 'bg-rose-500/20 text-rose-200 border-rose-400/50'
              : 'bg-slate-800 text-slate-300 border-slate-600 hover:border-cyan-400'
          "
        >
          <app-live-icon [name]="simulateError() ? 'wifi_off' : 'cloud_done'" />
          {{ simulateError() ? 'Simula HTTP 500: ATTIVO' : 'Simula HTTP 500: OFF' }}
        </button>
      </div>

      <!-- ErrorService Banner (when optimistic update rolls back) -->
      @if (errorMessage()) {
        <div
          role="alert"
          class="rounded-xl bg-rose-950/70 border border-rose-500/50 px-4 py-3 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5 text-xs text-rose-100">
            <app-live-icon name="error_outline" sizeClass="w-5 h-5 text-rose-400" />
            <span><strong>ErrorService:</strong> {{ errorMessage() }} (Stato ripristinato con rollback!)</span>
          </div>
          <button
            type="button"
            (click)="clearError()"
            class="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/30 hover:bg-rose-500/40 text-rose-100 cursor-pointer shrink-0"
          >
            Okay
          </button>
        </div>
      }

      <!-- Your Favorite Places -->
      <section class="rounded-xl bg-[#162033] border border-cyan-500/25 p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-display text-sm font-bold text-cyan-200">
            Your Favorite Places ({{ userPlaces().length }})
          </h4>
          @if (pendingPlaceId()) {
            <span class="font-mono text-[11px] text-amber-300">
              HTTP request in flight...
            </span>
          } @else {
            <span class="text-[11px] text-slate-400">Clicca una card per rimuoverla (DELETE)</span>
          }
        </div>

        @if (userPlaces().length === 0) {
          <p class="text-xs text-slate-400 py-4 text-center border border-dashed border-slate-700 rounded-lg">
            Nessun luogo salvato. Seleziona una destinazione qui sotto per inviare una PUT ottimistica.
          </p>
        } @else {
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            @for (place of userPlaces(); track place.id) {
              <button
                type="button"
                (click)="removePlace(place)"
                class="group relative rounded-xl overflow-hidden border border-cyan-400/30 hover:border-rose-400 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <svg
                  viewBox="0 0 200 110"
                  class="w-full h-24 block"
                  aria-hidden="true"
                >
                  <rect width="200" height="110" [attr.fill]="place.palette[0]" />
                  <circle cx="155" cy="28" r="18" [attr.fill]="place.palette[2]" opacity="0.85" />
                  <path d="M0 82 Q50 48 100 72 T200 66 L200 110 L0 110 Z" [attr.fill]="place.palette[1]" />
                  <path d="M0 95 Q70 72 135 88 T200 84 L200 110 L0 110 Z" [attr.fill]="place.palette[0]" opacity="0.65" />
                </svg>
                <div class="bg-[#0F172A]/95 px-2.5 py-2">
                  <p class="text-xs font-semibold text-white truncate group-hover:text-rose-300 transition-colors">
                    {{ place.title }}
                  </p>
                  <p class="text-[10px] text-slate-400 truncate">{{ place.region }}</p>
                </div>
              </button>
            }
          </div>
        }
      </section>

      <!-- Available Places -->
      <section class="rounded-xl bg-[#162033] border border-slate-700/80 p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-display text-sm font-bold text-white">
            Available Places ({{ availablePlaces().length }})
          </h4>
          <span class="text-[11px] text-slate-400">Clicca per aggiungere ai preferiti (PUT)</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          @for (place of availablePlaces(); track place.id) {
            @let isSelected = isFavorite(place.id);
            <button
              type="button"
              (click)="selectPlace(place)"
              [disabled]="isSelected"
              class="group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-default"
              [class]="isSelected ? 'border-emerald-400/50' : 'border-slate-700 hover:border-cyan-400'"
            >
              <svg viewBox="0 0 200 110" class="w-full h-24 block" aria-hidden="true">
                <rect width="200" height="110" [attr.fill]="place.palette[0]" />
                <circle cx="45" cy="30" r="16" [attr.fill]="place.palette[2]" opacity="0.85" />
                <path d="M0 78 L55 44 L105 76 L150 40 L200 74 L200 110 L0 110 Z" [attr.fill]="place.palette[1]" />
                <path d="M0 94 Q100 74 200 94 L200 110 L0 110 Z" [attr.fill]="place.palette[0]" opacity="0.6" />
              </svg>
              <div class="bg-[#0B1220] px-2.5 py-2">
                <p class="text-xs font-semibold text-white truncate">
                  {{ place.title }}
                </p>
                <p class="text-[10px] font-mono text-slate-400 truncate">
                  {{ isSelected ? '✓ Salvato' : place.region }}
                </p>
              </div>
            </button>
          }
        </div>
      </section>

      <!-- HTTP Logging Interceptor Feed -->
      <div class="rounded-xl bg-[#0B1120] border border-slate-800 p-4">
        <div class="flex items-center gap-2 text-xs font-mono text-cyan-300 mb-2">
          <app-live-icon name="http" />
          <span>HttpInterceptor Log (loggingInterceptor)</span>
        </div>
        <ul class="space-y-1 font-mono text-[11px]">
          @for (entry of interceptorLog(); track entry.id) {
            <li class="flex items-center justify-between gap-2 text-slate-300">
              <span class="truncate">
                <strong [class]="entry.method === 'DELETE' ? 'text-rose-300' : entry.method === 'PUT' ? 'text-cyan-300' : 'text-emerald-300'">
                  {{ entry.method }}
                </strong>
                {{ entry.url }}
              </span>
              <span
                class="shrink-0"
                [class]="entry.status.startsWith('500') ? 'text-rose-400 font-semibold' : 'text-emerald-400'"
              >
                {{ entry.status }}
              </span>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class PlacesLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  private readonly destroyRef = inject(DestroyRef);

  readonly availablePlaces = signal<readonly DemoPlace[]>(DEMO_PLACES);
  readonly userPlaces = signal<readonly DemoPlace[]>(
    DEMO_PLACES.filter((p) => INITIAL_USER_PLACE_IDS.includes(p.id)),
  );
  readonly simulateError = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly pendingPlaceId = signal<string | null>(null);
  readonly interceptorLog = signal<readonly HttpInterceptorLogEntry[]>([
    {
      id: 1,
      method: 'GET',
      url: '/places',
      status: '200 OK',
      timestamp: 'init',
    },
    {
      id: 2,
      method: 'GET',
      url: '/user-places',
      status: '200 OK',
      timestamp: 'init',
    },
  ]);

  readonly favoriteIds = computed(() => new Set(this.userPlaces().map((p) => p.id)));

  private nextLogId = 3;
  private lastReset = 0;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const timer of this.timers) {
        clearTimeout(timer);
      }
      this.timers.clear();
    });

    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.userPlaces.set(DEMO_PLACES.filter((p) => INITIAL_USER_PLACE_IDS.includes(p.id)));
        this.simulateError.set(false);
        this.errorMessage.set('');
        this.pendingPlaceId.set(null);
        this.emitTelemetry(
          'Reset PlacePicker',
          'Ripristinati i preferiti iniziali e disattivata la simulazione HTTP 500.',
          `${SNAPSHOT_ROOT}/places/places.service.ts`,
        );
      }
    });
  }

  isFavorite(placeId: string): boolean {
    return this.favoriteIds().has(placeId);
  }

  toggleSimulateError(): void {
    this.simulateError.update((v) => !v);
    this.errorMessage.set('');
    this.emitTelemetry(
      'Simulazione errore HTTP + catchError()',
      this.simulateError()
        ? 'Ogni prossima PUT/DELETE fallirà con HTTP 500 per mostrare il rollback ottimistico.'
        : 'Risposte HTTP simulate tornate a 200 OK.',
      `${SNAPSHOT_ROOT}/places/places.service.ts`,
    );
  }

  clearError(): void {
    this.errorMessage.set('');
  }

  selectPlace(place: DemoPlace): void {
    const prevPlaces = this.userPlaces();
    this.userPlaces.set(addPlaceOptimistically(prevPlaces, place));
    this.pendingPlaceId.set(place.id);
    this.errorMessage.set('');

    const shouldFail = this.simulateError();
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      this.pendingPlaceId.set(null);

      if (shouldFail) {
        this.userPlaces.set(prevPlaces);
        this.errorMessage.set('Failed to store selected place.');
        this.pushLog('PUT', `/user-places (${place.id})`, '500 ERROR (Rollback)');
        this.emitTelemetry(
          'Rollback Optimistic UI + ErrorService',
          `PUT /user-places fallita: catchError() ha ripristinato prevPlaces e invocato ErrorService.showError().`,
          `${SNAPSHOT_ROOT}/shared/error.service.ts`,
        );
      } else {
        this.pushLog('PUT', `/user-places (${place.id})`, '200 OK');
        this.emitTelemetry(
          'Optimistic Update con HttpClient.put()',
          `"${place.title}" aggiunto istantaneamente al signal userPlaces e confermato dal server (200 OK).`,
          `${SNAPSHOT_ROOT}/places/places.service.ts`,
        );
      }
    }, 380);
    this.timers.add(timer);
  }

  removePlace(place: DemoPlace): void {
    const prevPlaces = this.userPlaces();
    this.userPlaces.set(removePlaceOptimistically(prevPlaces, place.id));
    this.pendingPlaceId.set(place.id);
    this.errorMessage.set('');

    const shouldFail = this.simulateError();
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      this.pendingPlaceId.set(null);

      if (shouldFail) {
        this.userPlaces.set(prevPlaces);
        this.errorMessage.set('Failed to remove the selected place.');
        this.pushLog('DELETE', `/user-places/${place.id}`, '500 ERROR (Rollback)');
        this.emitTelemetry(
          'Rollback DELETE + ErrorService',
          `DELETE /user-places/${place.id} fallita: "${place.title}" ripristinato automaticamente in lista.`,
          `${SNAPSHOT_ROOT}/places/places.service.ts`,
        );
      } else {
        this.pushLog('DELETE', `/user-places/${place.id}`, '200 OK');
        this.emitTelemetry(
          'HttpClient.delete() + Optimistic Removal',
          `"${place.title}" rimosso ottimisticamente e confermato da DELETE /user-places/${place.id}.`,
          `${SNAPSHOT_ROOT}/places/places.service.ts`,
        );
      }
    }, 380);
    this.timers.add(timer);
  }

  private pushLog(
    method: 'GET' | 'PUT' | 'DELETE',
    url: string,
    status: '200 OK' | '500 ERROR (Rollback)',
  ): void {
    const entry: HttpInterceptorLogEntry = {
      id: this.nextLogId++,
      method,
      url,
      status,
      timestamp: new Date().toLocaleTimeString('it-IT'),
    };
    this.interceptorLog.update((prev) => [entry, ...prev].slice(0, 6));
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Luoghi preferiti', value: `${this.userPlaces().length} / ${DEMO_PLACES.length}` },
        { label: 'Modalità rete', value: this.simulateError() ? 'Errore 500' : '200 OK' },
      ],
    });
  }
}
