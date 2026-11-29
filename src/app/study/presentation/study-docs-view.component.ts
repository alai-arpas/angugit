import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SourceViewerFacade } from '../../catalog/application/source-viewer.facade';
import { hasLiveApp } from '../../live-apps/domain/live-app-registry.model';
import { StudyDocsFacade } from '../application/study-docs.facade';

@Component({
  selector: 'app-study-docs-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section aria-labelledby="study-heading" class="space-y-6">
      <!-- Editorial Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div class="max-w-2xl">
          <p class="text-xs font-medium text-[#C81E45] tracking-wide">
            Single Source of Truth · docs/study/
          </p>
          <h1
            id="study-heading"
            class="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Schede di Studio, Percorso Pratico &amp; Documentazione
          </h1>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {{ facade.sectionDocs().length }} schede sintetiche allineate alle sezioni del corso più {{ facade.guideDocs().length }} guide trasversali. I link interni cambiano scheda, i riferimenti a <code class="font-mono text-xs">code-snapshots/</code> aprono il Source Code Drawer.
          </p>
        </div>

        <div class="text-xs text-slate-500 font-mono tabular-nums shrink-0">
          {{ facade.docs().length }} documenti Markdown · Rendering sanitizzato
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left Sidebar: Guides + 15 Section Sheets -->
        <aside
          aria-label="Indice schede di studio"
          class="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div class="p-3.5 border-b border-slate-200">
            <label for="docs-search" class="sr-only">Cerca tra le schede di studio</label>
            <input
              id="docs-search"
              type="search"
              [value]="facade.searchQuery()"
              (input)="onSearch($event)"
              placeholder="Cerca scheda o argomento..."
              class="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4338CA] focus:bg-white focus:outline-none"
            />
          </div>

          <div class="max-h-[680px] overflow-y-auto divide-y divide-slate-200">
            <!-- Guide Trasversali -->
            @if (facade.guideDocs().length > 0) {
              <div class="p-2.5">
                <p class="px-2 py-1 text-[11px] font-semibold text-[#C81E45] tracking-wide">
                  Guide Trasversali ({{ facade.guideDocs().length }})
                </p>
                <ul class="mt-1 space-y-0.5">
                  @for (doc of facade.guideDocs(); track doc.slug) {
                    @let active = facade.activeDoc()?.slug === doc.slug;
                    <li>
                      <button
                        type="button"
                        (click)="openDoc(doc.slug)"
                        [attr.aria-current]="active ? 'page' : null"
                        class="w-full text-left px-2.5 py-2 rounded-lg text-xs sm:text-[13px] transition-colors"
                        [class.bg-[#EEF2FF]]="active"
                        [class.text-[#4338CA]]="active"
                        [class.font-semibold]="active"
                        [class.text-slate-700]="!active"
                        [class.hover:bg-slate-50]="!active"
                        [class.font-medium]="!active"
                      >
                        {{ doc.title }}
                      </button>
                    </li>
                  }
                </ul>
              </div>
            }

            <!-- 15 Sezioni del Corso -->
            @if (facade.sectionDocs().length > 0) {
              <div class="p-2.5">
                <p class="px-2 py-1 text-[11px] font-semibold text-slate-500 tracking-wide">
                  Sezioni del Corso ({{ facade.sectionDocs().length }})
                </p>
                <ul class="mt-1 space-y-0.5">
                  @for (doc of facade.sectionDocs(); track doc.slug) {
                    @let active = facade.activeDoc()?.slug === doc.slug;
                    @let withApp = sectionHasLiveApp(doc.slug);
                    <li
                      class="rounded-lg transition-colors"
                      [class]="active ? 'bg-[#EEF2FF]' : 'hover:bg-slate-50'"
                    >
                      <div class="flex items-center justify-between gap-2 px-2.5 py-2">
                        <button
                          type="button"
                          (click)="openDoc(doc.slug)"
                          [attr.aria-current]="active ? 'page' : null"
                          class="flex-1 min-w-0 text-left text-xs sm:text-[13px] cursor-pointer"
                          [class]="active ? 'text-[#4338CA] font-semibold' : 'text-slate-700'"
                        >
                          {{ doc.title }}
                        </button>
                        @if (withApp) {
                          <a
                            [routerLink]="['/live', doc.slug]"
                            title="Apri applicazione live"
                            class="text-[11px] font-semibold text-emerald-700 hover:text-[#C81E45] whitespace-nowrap shrink-0"
                          >
                            App →
                          </a>
                        }
                      </div>
                    </li>
                  }
                </ul>
              </div>
            }
          </div>
        </aside>

        <!-- Main Reading Column -->
        <article class="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
          @if (facade.isLoadingDoc() || facade.isLoadingList()) {
            <p class="text-sm text-slate-500">Caricamento scheda di studio...</p>
          } @else if (facade.error()) {
            <div role="alert" class="p-5 border border-red-200 bg-red-50/50 rounded-lg text-sm text-red-700">
              {{ facade.error() }}
            </div>
          } @else if (facade.activeDoc()) {
            @let doc = facade.activeDoc()!;
            <div class="max-w-3xl">
              <div class="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-200 text-xs text-slate-500">
                <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span class="font-medium text-[#C81E45]">{{ doc.category }}</span>
                  <span aria-hidden="true">·</span>
                  <span class="font-mono">{{ doc.repoPath }}</span>
                  <span aria-hidden="true">·</span>
                  <span class="font-mono tabular-nums">{{ doc.readingMinutes }} min lettura</span>
                </div>

                <button
                  type="button"
                  (click)="openRawMarkdown(doc.repoPath)"
                  class="font-mono text-xs text-[#4338CA] hover:text-[#C81E45] whitespace-nowrap"
                >
                  Vedi sorgente .md
                </button>
              </div>

              <div
                class="study-prose"
                (click)="onProseClick($event)"
                [innerHTML]="facade.renderedHtml()"
              ></div>
            </div>
          }
        </article>
      </div>
    </section>
  `,
})
export class StudyDocsViewComponent {
  readonly slug = input<string | undefined>(undefined);
  readonly facade = inject(StudyDocsFacade);
  private readonly router = inject(Router);
  private readonly sourceViewer = inject(SourceViewerFacade);

  constructor() {
    effect(() => {
      const routeSlug = this.slug();
      this.facade.loadIndex(routeSlug);
    });
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.facade.setSearch(target?.value ?? '');
  }

  openDoc(slug: string): void {
    this.router.navigate(['/study', slug]);
    this.facade.selectDoc(slug);
  }

  openRawMarkdown(repoPath: string): void {
    this.sourceViewer.openFile(repoPath);
  }

  sectionHasLiveApp(slug: string): boolean {
    return hasLiveApp(slug);
  }

  onProseClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;

    const kind = anchor.getAttribute('data-link-kind');
    if (kind === 'doc') {
      event.preventDefault();
      const targetSlug = anchor.getAttribute('data-doc-slug');
      if (targetSlug) {
        this.openDoc(targetSlug);
      }
      return;
    }

    if (kind === 'repo-file') {
      event.preventDefault();
      const repoPath = anchor.getAttribute('data-repo-path');
      if (repoPath) {
        this.sourceViewer.openFile(repoPath);
      }
    }
  }
}
