import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { formatBytes } from '../../catalog/domain/catalog.model';
import { HttpInspectorStore } from '../application/http-inspector.store';

@Component({
  selector: 'app-http-inspector-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.isOpen()) {
      <section
        id="http-inspector-panel"
        aria-label="HTTP Inspector delle chiamate REST"
        class="fixed inset-x-0 bottom-0 z-30 bg-white border-t border-slate-300 shadow-2xl"
      >
        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC]">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h2 class="font-display text-sm font-bold text-slate-900">
              HTTP Inspector (HttpInterceptorFn)
            </h2>
            <p class="font-mono text-xs text-slate-500 tabular-nums">
              {{ store.summary().total }} richieste · media {{ store.summary().avgDurationMs }} ms
              @if (store.summary().errors > 0) {
                · {{ store.summary().errors }} errori
              }
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="store.clear()"
              class="px-3 py-1.5 text-xs font-medium border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-md whitespace-nowrap"
            >
              Pulisci
            </button>
            <button
              type="button"
              (click)="store.close()"
              aria-label="Chiudi HTTP Inspector"
              class="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 rounded-md whitespace-nowrap"
            >
              Chiudi
            </button>
          </div>
        </div>

        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 max-h-60 overflow-auto">
          @if (store.traces().length === 0) {
            <p class="py-6 text-center text-xs sm:text-sm text-slate-500">
              Nessuna chiamata REST registrata. Naviga tra Esploratore, Schede o apri un file sorgente per osservare il traffico API.
            </p>
          } @else {
            <table class="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr class="border-b border-slate-200 text-slate-500">
                  <th class="py-2 pr-4 font-semibold">Ora</th>
                  <th class="py-2 pr-4 font-semibold">Metodo</th>
                  <th class="py-2 pr-4 font-semibold">Endpoint</th>
                  <th class="py-2 pr-4 font-semibold">Stato</th>
                  <th class="py-2 pr-4 font-semibold text-right">Latenza</th>
                  <th class="py-2 font-semibold text-right">Payload</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (trace of store.traces(); track trace.id) {
                  <tr class="hover:bg-slate-50">
                    <td class="py-2 pr-4 text-slate-500 tabular-nums whitespace-nowrap">
                      {{ trace.timestamp }}
                    </td>
                    <td class="py-2 pr-4 font-semibold text-[#4338CA] whitespace-nowrap">
                      {{ trace.method }}
                    </td>
                    <td class="py-2 pr-4 text-slate-800 max-w-md truncate" [title]="trace.url">
                      {{ trace.url }}
                    </td>
                    <td
                      class="py-2 pr-4 font-semibold tabular-nums whitespace-nowrap"
                      [class]="trace.ok ? 'text-emerald-700' : 'text-red-700'"
                    >
                      {{ trace.status }} {{ trace.ok ? 'OK' : 'ERR' }}
                    </td>
                    <td class="py-2 pr-4 text-right text-slate-700 tabular-nums whitespace-nowrap">
                      {{ trace.durationMs }} ms
                    </td>
                    <td class="py-2 text-right text-slate-500 tabular-nums whitespace-nowrap">
                      {{ formatSize(trace.payloadBytes) }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </section>
    }
  `,
})
export class HttpInspectorPanelComponent {
  readonly store = inject(HttpInspectorStore);

  formatSize(bytes: number): string {
    return formatBytes(bytes);
  }
}
