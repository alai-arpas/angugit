import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SourceCodeDrawerComponent } from './catalog/presentation/source-code-drawer.component';
import { HttpInspectorStore } from './inspector/application/http-inspector.store';
import { HttpInspectorPanelComponent } from './inspector/presentation/http-inspector-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    SourceCodeDrawerComponent,
    HttpInspectorPanelComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <!-- Top Bar Contract: 3 zones, single row, clean typography -->
      <header
        class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200"
      >
        <div
          class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8"
        >
          <a
            routerLink="/explorer"
            class="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-[#C81E45] transition-colors whitespace-nowrap shrink-0"
          >
            Angular Learning Hub
          </a>

          <nav
            aria-label="Navigazione principale"
            class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              routerLink="/explorer"
              routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
              class="py-5 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Esploratore
            </a>
            <a
              routerLink="/live"
              routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
              class="py-5 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              App Live
            </a>
            <a
              routerLink="/diagrams"
              routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
              class="py-5 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Diagrammi
            </a>
            <a
              routerLink="/study"
              routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
              class="py-5 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Schede di Studio
            </a>
          </nav>

          <div class="flex items-center shrink-0">
            <button
              type="button"
              (click)="inspectorStore.toggle()"
              [attr.aria-expanded]="inspectorStore.isOpen()"
              aria-controls="http-inspector-panel"
              class="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              [class]="
                inspectorStore.isOpen()
                  ? 'bg-[#4338CA] text-white hover:bg-[#3730A3]'
                  : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              "
            >
              <span>HTTP Inspector</span>
              <span class="font-mono tabular-nums text-xs opacity-85">
                ({{ inspectorStore.summary().total }})
              </span>
            </button>
          </div>
        </div>

        <!-- Mobile single-line nav bar (kept compact within mobile sticky cap) -->
        <nav
          aria-label="Navigazione mobile"
          class="md:hidden border-t border-slate-200 bg-white px-4 flex items-center justify-around gap-2"
        >
          <a
            routerLink="/explorer"
            routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
            class="py-2.5 text-xs font-medium text-slate-600 border-b-2 border-transparent whitespace-nowrap shrink-0"
          >
            Esploratore
          </a>
          <a
            routerLink="/live"
            routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
            class="py-2.5 text-xs font-medium text-slate-600 border-b-2 border-transparent whitespace-nowrap shrink-0"
          >
            App Live
          </a>
          <a
            routerLink="/diagrams"
            routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
            class="py-2.5 text-xs font-medium text-slate-600 border-b-2 border-transparent whitespace-nowrap shrink-0"
          >
            Diagrammi
          </a>
          <a
            routerLink="/study"
            routerLinkActive="text-[#C81E45] border-b-2 border-[#C81E45]"
            class="py-2.5 text-xs font-medium text-slate-600 border-b-2 border-transparent whitespace-nowrap shrink-0"
          >
            Schede di Studio
          </a>
        </nav>
      </header>

      <main class="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <router-outlet />
      </main>

      <app-source-code-drawer />
      <app-http-inspector-panel />
    </div>
  `,
})
export class AppComponent {
  readonly inspectorStore = inject(HttpInspectorStore);
}
