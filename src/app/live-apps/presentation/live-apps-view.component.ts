import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { SourceViewerFacade } from '../../catalog/application/source-viewer.facade';
import { EasyTaskLiveStore } from '../application/easytask-live.store';
import {
  findLiveAppBySectionId,
  LIVE_APPS_REGISTRY,
  LiveAppEntry,
} from '../domain/live-app-registry.model';
import { EasyTaskLiveAppComponent } from './easytask-live-app.component';

@Component({
  selector: 'app-live-apps-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, EasyTaskLiveAppComponent],
  template: `
    <section aria-labelledby="live-apps-heading" class="space-y-6">
      <!-- Editorial Page Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div class="max-w-2xl">
          <p class="text-xs font-medium text-[#C81E45] tracking-wide">
            Sandbox Interattiva · Sezione {{ activeApp().sectionId }}
          </p>
          <h1
            id="live-apps-heading"
            class="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            App Live del Corso: {{ activeApp().appName }}
          </h1>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {{ activeApp().description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-500 shrink-0">
          <span>{{ activeApp().sectionId }}</span>
          <span aria-hidden="true">·</span>
          <span>Snapshot {{ activeApp().snapshotName }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ easyTaskStore.totalTasksCount() }} task in localStorage</span>
        </div>
      </div>

      <!-- Two-Zone Educational Sandbox Layout (8-col Live App Stage + 4-col Inspector Deck) -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <!-- Left Zone: Live Running Angular App Frame -->
        <div class="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <!-- Sandbox Toolbar -->
          <div class="px-4 py-3 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 min-w-0">
              <span class="font-semibold text-slate-900">{{ activeApp().appName }}</span>
              <span aria-hidden="true" class="text-slate-300">/</span>
              <span class="font-mono text-slate-500 truncate">
                code-snapshots/{{ activeApp().sectionId }}/{{ activeApp().snapshotName }}
              </span>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                (click)="easyTaskStore.resetDemo()"
                class="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Ripristina dati iniziali
              </button>
              <a
                [routerLink]="['/study', activeApp().studyDocSlug]"
                class="px-3 py-1.5 text-xs font-medium text-white bg-[#C81E45] hover:bg-[#A61838] rounded-lg transition-colors whitespace-nowrap"
              >
                Apri Scheda {{ activeApp().sectionId }}
              </a>
            </div>
          </div>

          <!-- Live App Viewport -->
          @switch (activeApp().sectionId) {
            @case ('02-essentials') {
              <app-easytask-live />
            }
          }
        </div>

        <!-- Right Zone: Contextual Angular Concept & Source Deck -->
        <aside
          aria-label="Ispettore didattico dell'app live"
          class="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          <!-- Live Pattern Triggered by User Interaction -->
          <div class="pb-5 border-b border-slate-200">
            <p class="text-xs font-semibold text-[#4338CA] tracking-wide">
              Ultima interazione Angular osservata
            </p>
            <h2 class="mt-1.5 font-display text-lg font-bold text-slate-900">
              {{ easyTaskStore.lastEvent().pattern }}
            </h2>
            <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {{ easyTaskStore.lastEvent().detail }}
            </p>
            <button
              type="button"
              (click)="openSource(easyTaskStore.lastEvent().sourcePath)"
              class="mt-3 inline-flex items-center text-xs font-semibold text-[#4338CA] hover:text-[#C81E45] transition-colors cursor-pointer"
            >
              Apri il file corrispondente nel Drawer →
            </button>
          </div>

          <!-- Live Reactive State Summary -->
          <div class="pb-5 border-b border-slate-200 space-y-2.5">
            <h3 class="text-xs font-semibold text-slate-500 tracking-wide">
              Stato Live dell’Applicazione
            </h3>
            <dl class="grid grid-cols-2 gap-3 text-sm">
              <div class="bg-[#F8FAFC] border border-slate-200/80 rounded-lg px-3 py-2.5">
                <dt class="text-[11px] text-slate-500">Utente selezionato</dt>
                <dd class="mt-0.5 font-semibold text-slate-900 truncate">
                  {{ easyTaskStore.selectedUser()?.name ?? 'Nessuno' }}
                </dd>
              </div>
              <div class="bg-[#F8FAFC] border border-slate-200/80 rounded-lg px-3 py-2.5">
                <dt class="text-[11px] text-slate-500">Task salvati</dt>
                <dd class="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {{ easyTaskStore.totalTasksCount() }} totali
                </dd>
              </div>
            </dl>
          </div>

          <!-- Real Course Source Files -->
          <div class="pb-5 border-b border-slate-200">
            <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
              File Reali in 02-essentials/36-localstorage
            </h3>
            <div class="space-y-2">
              @for (link of activeApp().sourceLinks; track link.repoPath) {
                <button
                  type="button"
                  (click)="openSource(link.repoPath)"
                  class="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-[#4338CA] hover:bg-[#EEF2FF]/50 transition-colors cursor-pointer"
                >
                  <p class="font-mono text-xs font-semibold text-slate-900">
                    {{ link.label }}
                  </p>
                  <p class="text-[11px] text-slate-500 mt-0.5">
                    {{ link.role }}
                  </p>
                </button>
              }
            </div>
          </div>

          <!-- Concepts Practiced -->
          <div>
            <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2">
              Concetti Angular in Azione
            </h3>
            <ul class="space-y-1.5 text-sm text-slate-700">
              @for (concept of activeApp().concepts; track concept) {
                <li class="flex items-baseline gap-2">
                  <span aria-hidden="true" class="text-[#C81E45] font-bold">–</span>
                  <span>{{ concept }}</span>
                </li>
              }
            </ul>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class LiveAppsViewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sourceViewer = inject(SourceViewerFacade);
  readonly easyTaskStore = inject(EasyTaskLiveStore);

  private readonly routeSectionId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('sectionId'))),
    { initialValue: null },
  );

  readonly activeApp = computed<LiveAppEntry>(() => {
    const requested = this.routeSectionId();
    return findLiveAppBySectionId(requested) ?? LIVE_APPS_REGISTRY[0];
  });

  openSource(repoPath: string): void {
    this.sourceViewer.openFile(repoPath);
  }
}
