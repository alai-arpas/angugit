import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { SourceViewerFacade } from '../application/source-viewer.facade';
import { formatBytes } from '../domain/catalog.model';

@Component({
  selector: 'app-source-code-drawer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (viewer.isOpen()) {
      <!-- Backdrop -->
      <div
        class="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
        (click)="viewer.close()"
        aria-hidden="true"
      ></div>

      <!-- Drawer Panel -->
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-drawer-title"
        class="fixed inset-y-0 right-0 z-50 w-full max-w-3xl bg-white border-l border-slate-200 shadow-2xl flex flex-col"
      >
        <!-- Drawer Header -->
        <header class="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-[#F8FAFC]">
          <div class="min-w-0">
            <h2
              id="source-drawer-title"
              class="font-display text-base sm:text-lg font-bold text-slate-900 truncate"
            >
              {{ viewer.activeFile()?.fileName ?? 'Source Code Drawer' }}
            </h2>
            <p class="mt-0.5 font-mono text-xs text-slate-500 break-all">
              {{ viewer.activePath() }}
            </p>
            @if (viewer.activeFile(); as file) {
              <p class="mt-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                {{ file.language }} · {{ file.lineCount }} righe · {{ formatSize(file.sizeBytes) }}
              </p>
            }
          </div>

          <div class="flex items-center gap-2 shrink-0">
            @if (viewer.activeFile(); as file) {
              @if (file.githubUrl && file.githubUrl.startsWith('https://github.com/')) {
                <a
                  [href]="file.githubUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="px-3 py-1.5 text-xs font-medium border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  Apri su GitHub ↗
                </a>
              }
              <button
                type="button"
                (click)="viewer.copyContent()"
                class="px-3 py-1.5 text-xs font-medium border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {{ viewer.copied() ? 'Copiato' : 'Copia codice' }}
              </button>
            }
            <button
              type="button"
              (click)="viewer.close()"
              aria-label="Chiudi Source Code Drawer"
              class="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Chiudi
            </button>
          </div>
        </header>

        <!-- Drawer Body -->
        <div class="flex-1 overflow-auto bg-white">
          @if (viewer.isLoading()) {
            <div class="p-8 text-sm text-slate-500">
              Lettura del file sorgente in corso...
            </div>
          } @else if (viewer.error()) {
            <div role="alert" class="m-6 p-5 border border-red-200 bg-red-50/60 rounded-lg">
              <p class="text-sm font-semibold text-red-800">Accesso al file non riuscito</p>
              <p class="mt-1 text-sm text-red-700">{{ viewer.error() }}</p>
            </div>
          } @else if (viewer.highlightedLines().length > 0) {
            <table class="source-code-table w-full border-collapse font-mono text-xs sm:text-[13px] leading-6">
              <tbody>
                @for (line of viewer.highlightedLines(); track line.lineNumber) {
                  <tr class="hover:bg-slate-50/80">
                    <td
                      class="select-none text-right align-top px-3.5 py-0 text-slate-400 bg-[#F8FAFC] border-r border-slate-200 tabular-nums w-12"
                    >
                      {{ line.lineNumber }}
                    </td>
                    <td class="px-4 py-0 whitespace-pre text-slate-800">
                      <span [innerHTML]="line.html"></span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </aside>
    }
  `,
})
export class SourceCodeDrawerComponent {
  readonly viewer = inject(SourceViewerFacade);

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.viewer.isOpen()) {
      this.viewer.close();
    }
  }

  formatSize(bytes: number): string {
    return formatBytes(bytes);
  }
}
