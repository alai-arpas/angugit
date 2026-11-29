import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SourceViewerFacade } from '../../catalog/application/source-viewer.facade';
import { DiagramCanvasFacade } from '../application/diagram-canvas.facade';
import { DiagramNodeTone } from '../domain/diagram.model';

@Component({
  selector: 'app-diagrams-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section aria-labelledby="diagrams-heading" class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div class="max-w-2xl">
          <p class="text-xs font-medium text-[#4338CA] tracking-wide">
            Architettura Visiva Interattiva · {{ facade.diagrams.length }} Diagrammi Angular &amp; NestJS
          </p>
          <h1
            id="diagrams-heading"
            class="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Diagrammi Interattivi del Corso
          </h1>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Trascina la tela, usa lo zoom o clicca qualsiasi nodo per aprire l’Inspector laterale, navigare nei sottolivelli e leggere i file reali del repository (Angular, NestJS e schemi Zod).
          </p>
        </div>

        <div class="text-xs text-slate-500 font-mono tabular-nums shrink-0">
          Zoom {{ Math.round(facade.zoom() * 100) }}% · Trascinamento mouse &amp; touch
        </div>
      </div>

      <!-- Diagram Selector Tabs -->
      <div
        role="tablist"
        aria-label="Seleziona diagramma interattivo"
        class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto"
      >
        @for (diagram of facade.diagrams; track diagram.id) {
          @let active = facade.activeDiagramId() === diagram.id;
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="active"
            (click)="facade.selectDiagram(diagram.id)"
            class="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4338CA]"
            [class]="
              active
                ? 'bg-white text-[#C81E45] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            "
          >
            {{ diagram.shortTitle }}
          </button>
        }
      </div>

      <!-- Two-Zone Interactive Sandbox Layout (65-70% Stage + 30-35% Inspector) -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <!-- Interactive SVG Canvas Zone -->
        <div class="xl:col-span-8 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
          <!-- Stage Toolbar & Drill-down Breadcrumbs -->
          <div class="px-4 py-3 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <nav aria-label="Percorso drill-down diagramma" class="flex flex-wrap items-center gap-1.5 text-xs">
                @for (crumb of facade.breadcrumbs(); track crumb.label; let idx = $index; let last = $last) {
                  @if (idx > 0) {
                    <span aria-hidden="true" class="text-slate-400">/</span>
                  }
                  @if (last) {
                    <span class="font-semibold text-slate-900">{{ crumb.label }}</span>
                  } @else {
                    <button
                      type="button"
                      (click)="facade.navigateBreadcrumb(idx)"
                      class="font-medium text-[#4338CA] hover:text-[#C81E45] underline underline-offset-2"
                    >
                      {{ crumb.label }}
                    </button>
                  }
                }
              </nav>
              <p class="mt-0.5 text-xs text-slate-500">
                {{ facade.activeGraph().subtitle }}
              </p>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                (click)="facade.zoomOut()"
                aria-label="Zoom indietro"
                class="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-mono text-sm font-semibold"
              >
                −
              </button>
              <span class="w-12 text-center font-mono text-xs text-slate-600 tabular-nums">
                {{ Math.round(facade.zoom() * 100) }}%
              </span>
              <button
                type="button"
                (click)="facade.zoomIn()"
                aria-label="Zoom avanti"
                class="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-mono text-sm font-semibold"
              >
                +
              </button>
              <button
                type="button"
                (click)="facade.resetView()"
                aria-label="Reimposta vista diagramma"
                class="px-3 h-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Reset
              </button>
            </div>
          </div>

          <!-- Interactive SVG Stage with foreignObject nodes -->
          <div
            data-testid="diagram-svg-stage"
            class="relative flex-1 min-h-[440px] sm:min-h-[540px] diagram-blueprint-grid overflow-hidden select-none touch-none"
            [class.cursor-grab]="!dragging"
            [class.cursor-grabbing]="dragging"
            (wheel)="onWheel($event)"
            (pointerdown)="onPointerDown($event)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerUp($event)"
          >
            <svg
              class="w-full h-full min-h-[440px] sm:min-h-[540px]"
              [attr.viewBox]="'0 0 ' + facade.activeGraph().canvasWidth + ' ' + facade.activeGraph().canvasHeight"
              role="img"
              [attr.aria-label]="facade.activeGraph().title"
            >
              <defs>
                <marker
                  id="diagram-arrow"
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#64748B" />
                </marker>
              </defs>

              <g [attr.transform]="stageTransform()">
                <!-- Directional Cubic Bezier Edges -->
                @for (edge of facade.renderedEdges(); track edge.id) {
                  <path
                    [attr.d]="edge.geometry.pathD"
                    fill="none"
                    stroke="#94A3B8"
                    stroke-width="2"
                    [attr.stroke-dasharray]="edge.dashed ? '6 5' : null"
                    marker-end="url(#diagram-arrow)"
                  />
                  @if (edge.label) {
                    <g [attr.transform]="'translate(' + edge.geometry.labelX + ',' + edge.geometry.labelY + ')'">
                      <rect
                        x="-68"
                        y="-11"
                        width="136"
                        height="20"
                        rx="4"
                        fill="#FFFFFF"
                        fill-opacity="0.94"
                        stroke="#E2E8F0"
                        stroke-width="1"
                      />
                      <text
                        text-anchor="middle"
                        y="3"
                        fill="#475569"
                        font-size="10.5"
                        font-family="DM Sans, sans-serif"
                        font-weight="500"
                      >
                        {{ edge.label }}
                      </text>
                    </g>
                  }
                }

                <!-- Interactive HTML Nodes via foreignObject -->
                @for (node of facade.activeGraph().nodes; track node.id) {
                  @let selected = facade.selectedNode()?.id === node.id;
                  <foreignObject
                    [attr.x]="node.x"
                    [attr.y]="node.y"
                    [attr.width]="node.width"
                    [attr.height]="node.height"
                    class="overflow-visible"
                  >
                    <div xmlns="http://www.w3.org/1999/xhtml" class="w-full h-full">
                      <button
                        type="button"
                        (pointerdown)="$event.stopPropagation()"
                        (click)="facade.selectNode(node.id)"
                        [attr.aria-pressed]="selected"
                        class="w-full h-full text-left rounded-xl border p-3.5 flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
                        [class]="nodeCardClasses(node.tone, selected)"
                      >
                        <div>
                          <div class="flex items-center justify-between gap-2 text-[11px] font-medium">
                            <span [class]="nodeKickerClasses(node.tone)">{{ node.kicker }}</span>
                            @if (node.drillDownGraph) {
                              <span class="font-mono text-[10px] text-[#4338CA]">Drill-down ▸</span>
                            }
                          </div>
                          <p class="mt-1 font-display text-[14px] font-bold text-slate-900 leading-snug">
                            {{ node.label }}
                          </p>
                        </div>
                        <p class="text-[11.5px] text-slate-600 leading-snug line-clamp-2">
                          {{ node.summary }}
                        </p>
                      </button>
                    </div>
                  </foreignObject>
                }
              </g>
            </svg>
          </div>
        </div>

        <!-- Contextual Node Inspector Panel -->
        <aside
          aria-label="Dettaglio nodo selezionato"
          class="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6"
        >
          @if (facade.selectedNode(); as node) {
            <div class="space-y-5">
              <div class="pb-4 border-b border-slate-200">
                <p class="text-xs font-semibold" [class]="nodeKickerClasses(node.tone)">
                  {{ node.kicker }}
                </p>
                <h2 class="mt-1 font-display text-xl font-bold text-slate-900">
                  {{ node.label }}
                </h2>
                <p class="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {{ node.details }}
                </p>
              </div>

              @if (node.drillDownGraph) {
                <button
                  type="button"
                  (click)="facade.drillInto(node.id)"
                  class="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors flex items-center justify-between"
                >
                  <span>Esplora sottolivello: {{ node.drillDownGraph.title.replace('Drill-down: ', '') }}</span>
                  <span aria-hidden="true">→</span>
                </button>
              }

              @if (node.takeaways.length > 0) {
                <div>
                  <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2">
                    Punti Chiave
                  </h3>
                  <ul class="space-y-1.5 text-sm text-slate-700">
                    @for (point of node.takeaways; track point) {
                      <li class="flex items-baseline gap-2">
                        <span aria-hidden="true" class="text-[#C81E45] font-bold">–</span>
                        <span>{{ point }}</span>
                      </li>
                    }
                  </ul>
                </div>
              }

              @if (node.fileLinks.length > 0) {
                <div class="pt-4 border-t border-slate-200">
                  <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
                    File Reali nel Repository
                  </h3>
                  <div class="space-y-2">
                    @for (link of node.fileLinks; track link.repoPath) {
                      <button
                        type="button"
                        (click)="openRepoFile(link.repoPath)"
                        class="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-[#C81E45] hover:bg-[#FFF1F2]/60 transition-colors"
                      >
                        <p class="text-xs font-semibold text-slate-900">{{ link.label }}</p>
                        <p class="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                          {{ link.repoPath }}
                        </p>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>

            <div class="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              @if (facade.drillPath().length > 0) {
                <button
                  type="button"
                  (click)="facade.navigateBreadcrumb(facade.drillPath().length - 1)"
                  class="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  ← Livello superiore
                </button>
              } @else {
                <span class="text-xs text-slate-400">Livello principale</span>
              }

              @if (node.studyDocSlug) {
                <a
                  [routerLink]="['/study', node.studyDocSlug]"
                  class="text-xs font-semibold text-[#4338CA] hover:text-[#C81E45] whitespace-nowrap"
                >
                  Leggi scheda correlata →
                </a>
              }
            </div>
          }
        </aside>
      </div>
    </section>
  `,
})
export class DiagramsViewComponent {
  readonly facade = inject(DiagramCanvasFacade);
  private readonly sourceViewer = inject(SourceViewerFacade);

  readonly Math = Math;
  dragging = false;
  private lastClientX = 0;
  private lastClientY = 0;

  stageTransform(): string {
    return `translate(${this.facade.panX()}, ${this.facade.panY()}) scale(${this.facade.zoom()})`;
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.1 : -0.1;
    this.facade.zoomByDelta(delta);
  }

  onPointerDown(event: PointerEvent): void {
    this.dragging = true;
    this.lastClientX = event.clientX;
    this.lastClientY = event.clientY;
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.dragging) return;
    const dx = event.clientX - this.lastClientX;
    const dy = event.clientY - this.lastClientY;
    this.lastClientX = event.clientX;
    this.lastClientY = event.clientY;
    this.facade.panBy(dx, dy);
  }

  onPointerUp(event: PointerEvent): void {
    if (!this.dragging) return;
    this.dragging = false;
    (event.currentTarget as HTMLElement | null)?.releasePointerCapture?.(event.pointerId);
  }

  openRepoFile(repoPath: string): void {
    this.sourceViewer.openFile(repoPath);
  }

  nodeCardClasses(tone: DiagramNodeTone, selected: boolean): string {
    if (selected) {
      return 'bg-[#EEF2FF] border-[#4338CA] ring-2 ring-[#4338CA]/25 shadow-md';
    }
    switch (tone) {
      case 'crimson':
        return 'bg-white border-rose-200 hover:border-[#C81E45] shadow-xs';
      case 'indigo':
        return 'bg-white border-indigo-200 hover:border-[#4338CA] shadow-xs';
      case 'emerald':
        return 'bg-white border-emerald-200 hover:border-emerald-600 shadow-xs';
      case 'amber':
        return 'bg-white border-amber-200 hover:border-amber-600 shadow-xs';
      default:
        return 'bg-white border-slate-200 hover:border-slate-400 shadow-xs';
    }
  }

  nodeKickerClasses(tone: DiagramNodeTone): string {
    switch (tone) {
      case 'crimson':
        return 'text-[#C81E45]';
      case 'indigo':
        return 'text-[#4338CA]';
      case 'emerald':
        return 'text-emerald-700';
      case 'amber':
        return 'text-amber-700';
      default:
        return 'text-slate-500';
    }
  }
}
