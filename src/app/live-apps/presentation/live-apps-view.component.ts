import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { SourceViewerFacade } from '../../catalog/application/source-viewer.facade';
import { EasyTaskLiveAppComponent } from '../apps/02-essentials/easytask-live-app.component';
import { EasyTaskLiveStore } from '../apps/02-essentials/easytask-live.store';
import { InvestmentCalculatorLiveAppComponent } from '../apps/04-essentials-practice/investment-calculator-live-app.component';
import { RectBindingLiveAppComponent } from '../apps/06-cmp-deep-dive/rect-binding-live-app.component';
import { DirectivesLiveAppComponent } from '../apps/07-directives-deep-dive/directives-live-app.component';
import { PipesLiveAppComponent } from '../apps/08-pipes-deep-dive/pipes-live-app.component';
import { TasksDiLiveAppComponent } from '../apps/09-services-deep-dive/tasks-di-live-app.component';
import { ChangeDetectionLiveAppComponent } from '../apps/10-change-detection/change-detection-live-app.component';
import { RxjsLiveAppComponent } from '../apps/11-rxjs/rxjs-live-app.component';
import { PlacesLiveAppComponent } from '../apps/12-http/places-live-app.component';
import { FormsLiveAppComponent } from '../apps/13-forms/forms-live-app.component';
import { RoutedTasksLiveAppComponent } from '../apps/14-routing/routed-tasks-live-app.component';
import { DeferLiveAppComponent } from '../apps/15-lazy-loading/defer-live-app.component';
import {
  findLiveAppBySectionId,
  LIVE_APPS_REGISTRY,
  LiveAppEntry,
  LiveAppTelemetry,
} from '../domain/live-app-registry.model';

@Component({
  selector: 'app-live-apps-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    EasyTaskLiveAppComponent,
    InvestmentCalculatorLiveAppComponent,
    RectBindingLiveAppComponent,
    DirectivesLiveAppComponent,
    PipesLiveAppComponent,
    TasksDiLiveAppComponent,
    ChangeDetectionLiveAppComponent,
    RxjsLiveAppComponent,
    PlacesLiveAppComponent,
    FormsLiveAppComponent,
    RoutedTasksLiveAppComponent,
    DeferLiveAppComponent,
  ],
  template: `
    <section aria-labelledby="live-apps-heading" class="space-y-6">
      <!-- Editorial Page Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div class="max-w-2xl">
          <p class="text-xs font-medium text-[#C81E45] tracking-wide">
            Sandbox Interattiva · {{ apps.length }} App Live del Corso
          </p>
          <h1
            id="live-apps-heading"
            class="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            App Live: {{ activeApp().appName }}
          </h1>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {{ activeApp().description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-500 shrink-0">
          <span>{{ activeApp().sectionId }}</span>
          <span aria-hidden="true">·</span>
          <span>Snapshot {{ activeApp().snapshotName }}</span>
        </div>
      </div>

      <!-- Course Live App Selector Tabs -->
      <div
        role="tablist"
        aria-label="Seleziona applicazione live del corso"
        class="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl"
      >
        @for (app of apps; track app.sectionId) {
          @let active = activeApp().sectionId === app.sectionId;
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="active"
            (click)="selectApp(app.sectionId)"
            class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4338CA]"
            [class]="
              active
                ? 'bg-white text-[#C81E45] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            "
          >
            {{ app.shortLabel }}
          </button>
        }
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
                (click)="resetActiveApp()"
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
            @case ('04-essentials-practice') {
              <app-investment-calculator-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('06-cmp-deep-dive') {
              <app-rect-binding-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('07-directives-deep-dive') {
              <app-directives-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('08-pipes-deep-dive') {
              <app-pipes-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('09-services-deep-dive') {
              <app-tasks-di-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('10-change-detection') {
              <app-change-detection-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('11-rxjs') {
              <app-rxjs-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('12-http') {
              <app-places-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('13-forms') {
              <app-forms-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('14-routing') {
              <app-routed-tasks-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
            }
            @case ('15-lazy-loading') {
              <app-defer-live
                [resetTick]="resetTick()"
                (telemetryChanged)="onTelemetry($event)"
              />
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
              {{ activeTelemetry().pattern }}
            </h2>
            <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {{ activeTelemetry().detail }}
            </p>
            <button
              type="button"
              (click)="openSource(activeTelemetry().sourcePath)"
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
              @for (stat of activeTelemetry().stats; track stat.label) {
                <div class="bg-[#F8FAFC] border border-slate-200/80 rounded-lg px-3 py-2.5">
                  <dt class="text-[11px] text-slate-500">{{ stat.label }}</dt>
                  <dd class="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums truncate">
                    {{ stat.value }}
                  </dd>
                </div>
              }
            </dl>
          </div>

          <!-- Real Course Source Files -->
          <div class="pb-5 border-b border-slate-200">
            <h3 class="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
              File Reali in {{ activeApp().sectionId }}/{{ activeApp().snapshotName }}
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
  private readonly router = inject(Router);
  private readonly sourceViewer = inject(SourceViewerFacade);
  readonly easyTaskStore = inject(EasyTaskLiveStore);

  readonly apps = LIVE_APPS_REGISTRY;
  readonly resetTick = signal<number>(0);
  private readonly customTelemetry = signal<LiveAppTelemetry | null>(null);

  private readonly routeSectionId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('sectionId'))),
    { initialValue: null },
  );

  readonly activeApp = computed<LiveAppEntry>(() => {
    const requested = this.routeSectionId();
    return findLiveAppBySectionId(requested) ?? LIVE_APPS_REGISTRY[0];
  });

  readonly activeTelemetry = computed<LiveAppTelemetry>(() => {
    if (this.activeApp().sectionId === '02-essentials') {
      const evt = this.easyTaskStore.lastEvent();
      return {
        pattern: evt.pattern,
        detail: evt.detail,
        sourcePath: evt.sourcePath,
        stats: [
          {
            label: 'Utente selezionato',
            value: this.easyTaskStore.selectedUser()?.name ?? 'Nessuno',
          },
          {
            label: 'Task salvati',
            value: `${this.easyTaskStore.totalTasksCount()} totali`,
          },
        ],
      };
    }

    const latest = this.customTelemetry();
    if (latest) return latest;

    const app = this.activeApp();
    return {
      pattern: `${app.appName} pronta`,
      detail: app.subtitle,
      sourcePath: app.sourceLinks[0]?.repoPath ?? '',
      stats: [
        { label: 'Sezione', value: app.sectionId },
        { label: 'Snapshot', value: app.snapshotName },
      ],
    };
  });

  selectApp(sectionId: string): void {
    this.customTelemetry.set(null);
    void this.router.navigate(['/live', sectionId]);
  }

  onTelemetry(telemetry: LiveAppTelemetry): void {
    this.customTelemetry.set(telemetry);
  }

  resetActiveApp(): void {
    if (this.activeApp().sectionId === '02-essentials') {
      this.easyTaskStore.resetDemo();
    } else {
      this.resetTick.update((n) => n + 1);
    }
  }

  openSource(repoPath: string): void {
    if (!repoPath) return;
    this.sourceViewer.openFile(repoPath);
  }
}
