import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseCatalogFacade } from '../application/course-catalog.facade';
import { SourceViewerFacade } from '../application/source-viewer.facade';
import { formatBytes } from '../domain/catalog.model';
import {
  findLiveAppBySectionId,
  LiveAppEntry,
} from '../../live-apps/domain/live-app-registry.model';
import { FileTreeNodeComponent } from './file-tree-node.component';

@Component({
  selector: 'app-course-explorer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FileTreeNodeComponent],
  template: `
    <section aria-labelledby="explorer-heading" class="space-y-6">
      <!-- Editorial Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div class="max-w-2xl">
          <p class="text-xs font-medium text-[#C81E45] tracking-wide">
            Angular - The Complete Guide · Snapshot Finali &amp; Backend NestJS/Zod
          </p>
          <h1
            id="explorer-heading"
            class="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Esploratore del Corso & Codice Sorgente
          </h1>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Naviga le 15 sezioni del corso Angular e i 4 moduli del backend NestJS DDD (con schemi Zod e file JSON in <code class="font-mono text-xs">data/catalog/</code>) nel Source Code Drawer.
          </p>
        </div>

        @if (catalogFacade.catalog(); as catalog) {
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500 font-mono tabular-nums shrink-0">
            <span>{{ catalog.totalSections }} sezioni</span>
            <span aria-hidden="true">·</span>
            <span>{{ catalog.totalFilesInFinalSnapshots }} file sorgente</span>
            <span aria-hidden="true">·</span>
            <span>Sola lettura</span>
          </div>
        }
      </div>

      <!-- Search & Track Filter Controls -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="w-full lg:max-w-sm">
          <label for="section-search" class="sr-only">Cerca sezione o concetto Angular</label>
          <input
            id="section-search"
            type="search"
            [value]="catalogFacade.query()"
            (input)="onSearchInput($event)"
            placeholder="Filtra per titolo, concetto (es. Signals, OnPush, NestJS, Zod)..."
            class="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-[#4338CA]/15"
          />
        </div>

        <div
          role="group"
          aria-label="Filtra per area tematica"
          class="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
        >
          @for (track of catalogFacade.tracks; track track) {
            <button
              type="button"
              (click)="catalogFacade.setTrack(track)"
              class="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4338CA]"
              [class]="
                catalogFacade.selectedTrack() === track
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              "
            >
              {{ track }}
            </button>
          }
        </div>
      </div>

      <!-- Loading & Error States -->
      @if (catalogFacade.isLoading()) {
        <div class="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Scansione delle sezioni in <code class="font-mono">code-snapshots/</code> in corso...
        </div>
      } @else if (catalogFacade.error()) {
        <div
          role="alert"
          class="bg-white border border-red-200 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div>
            <p class="text-sm font-semibold text-red-700">Errore nel caricamento del catalogo</p>
            <p class="mt-1 text-sm text-slate-600">{{ catalogFacade.error() }}</p>
          </div>
          <button
            type="button"
            (click)="catalogFacade.reload()"
            class="px-4 py-2 text-xs font-medium text-white bg-[#C81E45] hover:bg-[#A61838] rounded-lg whitespace-nowrap shrink-0"
          >
            Riprova
          </button>
        </div>
      } @else {
        <!-- Main 2-Column Split: Section Index + Active Final Snapshot Inspector -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left Column: Sections List -->
          <div class="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h2 class="text-xs font-semibold text-slate-500 tracking-wide">
                Sezioni del Corso ({{ catalogFacade.filteredSections().length }})
              </h2>
              @if (catalogFacade.query() || catalogFacade.selectedTrack() !== 'Tutte') {
                <button
                  type="button"
                  (click)="resetFilters()"
                  class="text-xs font-medium text-[#4338CA] hover:text-[#C81E45] whitespace-nowrap"
                >
                  Azzera filtri
                </button>
              }
            </div>

            @if (catalogFacade.filteredSections().length === 0) {
              <div class="p-8 text-center text-sm text-slate-500">
                Nessuna sezione corrisponde ai criteri di ricerca.
              </div>
            } @else {
              <ul class="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                @for (section of catalogFacade.filteredSections(); track section.id) {
                  @let isSelected = catalogFacade.selectedSection()?.id === section.id;
                  @let liveApp = getLiveApp(section.id);
                  <li
                    class="transition-colors"
                    [class]="isSelected ? 'bg-[#EEF2FF]/70' : 'bg-white hover:bg-slate-50'"
                  >
                    <button
                      type="button"
                      (click)="catalogFacade.selectSection(section.id)"
                      [attr.aria-current]="isSelected ? 'true' : null"
                      class="w-full text-left px-4 pt-3.5 pb-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#4338CA]"
                    >
                      <div class="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span class="font-mono tabular-nums font-medium text-[#C81E45]">
                          {{ section.id }}
                        </span>
                        <span class="truncate">{{ section.level }} · {{ section.fileCount }} file</span>
                      </div>
                      <p
                        class="mt-1 text-sm font-semibold leading-snug"
                        [class]="isSelected ? 'text-[#4338CA]' : 'text-slate-900'"
                      >
                        {{ section.title }}
                      </p>
                      <p class="mt-1 text-xs text-slate-500 font-mono truncate">
                        {{ section.track === 'Backend NestJS & Zod' ? 'Modulo server:' : 'Snapshot finale:' }}
                        {{ section.finalSnapshotName }}
                      </p>
                    </button>

                    <!-- Section Live App Indicator & Index-Only Launcher -->
                    <div class="px-4 pb-3 flex items-center justify-between gap-2 text-xs">
                      @if (liveApp) {
                        <span class="inline-flex items-center gap-1.5 font-medium text-emerald-700 min-w-0">
                          <span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                          <span class="truncate">App Live: {{ liveApp.appName }}</span>
                        </span>
                        <a
                          [routerLink]="['/live', section.id]"
                          class="font-semibold text-[#4338CA] hover:text-[#C81E45] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4338CA]"
                        >
                          Apri App →
                        </a>
                      } @else {
                        <span class="inline-flex items-center gap-1.5 text-slate-400">
                          <span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0"></span>
                          <span>Nessuna app live</span>
                        </span>
                      }
                    </div>
                  </li>
                }
              </ul>
            }
          </div>

          <!-- Right Column: Selected Final Snapshot Detail -->
          <div class="lg:col-span-7 xl:col-span-8">
            @if (catalogFacade.selectedSection(); as section) {
              <article class="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-7">
                <!-- Section Title & Metadata -->
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
                  <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                      <span class="font-mono font-medium text-[#C81E45]">{{ section.id }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ section.track }}</span>
                      <span aria-hidden="true">·</span>
                      <span>Livello {{ section.level }}</span>
                      <span aria-hidden="true">·</span>
                      @if (getLiveApp(section.id); as sectionApp) {
                        <span class="font-medium text-emerald-700">
                          Contiene App Live ({{ sectionApp.appName }})
                        </span>
                      } @else {
                        <span class="text-slate-400">Nessuna app live</span>
                      }
                      @if (section.attachmentsCount > 0) {
                        <span aria-hidden="true">·</span>
                        <span class="font-mono tabular-nums">{{ section.attachmentsCount }} allegati in attachments/</span>
                      }
                    </div>
                    <h2 class="font-display text-xl sm:text-2xl font-bold text-slate-900">
                      {{ section.title }}
                    </h2>
                    <p class="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-3xl">
                      {{ section.summary }}
                    </p>
                  </div>

                  <div class="flex flex-wrap sm:flex-col items-stretch gap-2 shrink-0">
                    <a
                      [routerLink]="['/study', section.studyDocSlug]"
                      class="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#C81E45] hover:bg-[#A61838] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E45]"
                    >
                      Apri Scheda di Studio
                    </a>
                  </div>
                </div>

                <!-- Key Concepts (Clean unboxed editorial list) -->
                <div>
                  <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
                    Concetti Chiave della Sezione
                  </h3>
                  <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-700">
                    @for (concept of section.keyConcepts; track concept) {
                      <li class="flex items-baseline gap-2">
                        <span aria-hidden="true" class="text-[#C81E45] font-bold">–</span>
                        <span>{{ concept }}</span>
                      </li>
                    }
                  </ul>
                </div>

                <!-- Highlighted Files of the Final Snapshot -->
                <div class="pt-5 border-t border-slate-200">
                  <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
                    <h3 class="text-xs font-semibold text-slate-500 tracking-wide">
                      {{ section.track === 'Backend NestJS & Zod' ? 'File Principali del Modulo Server & Zod' : 'File Principali nello Snapshot Finale' }}
                    </h3>
                    <span class="font-mono text-xs text-slate-500 truncate">
                      {{ section.finalSnapshotPath }}
                    </span>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    @for (file of section.highlightedFiles; track file.repoPath) {
                      <button
                        type="button"
                        (click)="openFile(file.repoPath)"
                        class="group flex items-center justify-between gap-3 px-3.5 py-2.5 text-left border border-slate-200 hover:border-[#4338CA] hover:bg-[#EEF2FF]/40 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#4338CA]"
                      >
                        <div class="min-w-0">
                          <p class="font-mono text-xs sm:text-[13px] font-medium text-slate-900 group-hover:text-[#4338CA] truncate">
                            {{ file.name }}
                          </p>
                          <p class="font-mono text-[11px] text-slate-500 truncate">
                            {{ file.relativeToSnapshot }}
                          </p>
                        </div>
                        <span class="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                          {{ formatSize(file.sizeBytes) }}
                        </span>
                      </button>
                    }
                  </div>
                </div>

                <!-- Full File Tree of Final Snapshot -->
                <div class="pt-5 border-t border-slate-200">
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <h3 class="text-xs font-semibold text-slate-500 tracking-wide">
                      {{ section.track === 'Backend NestJS & Zod' ? 'Albero Completo del Modulo' : 'Albero Completo dello Snapshot Finale' }} ({{ section.fileCount }} file)
                    </h3>
                    <span class="text-xs text-slate-400">
                      Clicca un file per aprire il Source Code Drawer
                    </span>
                  </div>

                  <div class="border border-slate-200 rounded-lg bg-[#F8FAFC]/60 p-2.5 max-h-[380px] overflow-y-auto">
                    @for (rootNode of section.fileTree; track rootNode.name) {
                      <app-file-tree-node
                        [node]="rootNode"
                        [depth]="0"
                        [activeRepoPath]="sourceViewer.activePath()"
                        (fileSelected)="openFile($event)"
                      />
                    }
                  </div>
                </div>
              </article>
            } @else {
              <div class="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                Seleziona una sezione dall’elenco per esplorare il codice sorgente dello snapshot finale.
              </div>
            }
          </div>
        </div>
      }
    </section>
  `,
})
export class CourseExplorerComponent implements OnInit {
  readonly catalogFacade = inject(CourseCatalogFacade);
  readonly sourceViewer = inject(SourceViewerFacade);

  ngOnInit(): void {
    this.catalogFacade.load();
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.catalogFacade.setQuery(target?.value ?? '');
  }

  resetFilters(): void {
    this.catalogFacade.setQuery('');
    this.catalogFacade.setTrack('Tutte');
  }

  openFile(repoPath: string): void {
    this.sourceViewer.openFile(repoPath);
  }

  formatSize(bytes: number): string {
    return formatBytes(bytes);
  }

  getLiveApp(sectionId: string): LiveAppEntry | null {
    return findLiveAppBySectionId(sectionId);
  }
}
