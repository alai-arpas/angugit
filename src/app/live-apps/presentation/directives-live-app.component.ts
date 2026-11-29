import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  effect,
  inject,
  Injectable,
  input,
  output,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  appendSafeLinkQueryParam,
  authenticateDemoUser,
  DEMO_LEARNING_LINKS,
  DemoPermission,
} from '../domain/directives-demo.model';
import { LiveAppTelemetry } from '../domain/live-app-registry.model';

@Injectable()
class DirectivesLiveState {
  readonly activePermission = signal<DemoPermission>('guest');
  readonly logs = signal<string[]>([]);
  readonly pendingLeaveUrl = signal<string | null>(null);

  recordLog(entry: string): void {
    this.logs.update((current) => [entry, ...current].slice(0, 6));
  }
}

@Directive({
  selector: '[appDemoLog]',
  standalone: true,
  host: {
    '(click)': 'onHostClick()',
  },
})
export class DemoLogDirective {
  private readonly state = inject(DirectivesLiveState);
  readonly logTag = input<string>('Elemento');

  onHostClick(): void {
    this.state.recordLog(`[LogDirective] Click registrato su ${this.logTag()}`);
  }
}

@Directive({
  selector: 'a[appDemoSafeLink]',
  standalone: true,
  host: {
    '(click)': 'onInterceptLink($event)',
  },
  hostDirectives: [DemoLogDirective],
})
export class DemoSafeLinkDirective {
  readonly queryParam = input<string>('myapp', { alias: 'appDemoSafeLink' });
  readonly originalHref = input.required<string>();
  private readonly state = inject(DirectivesLiveState);

  onInterceptLink(event: MouseEvent): void {
    event.preventDefault();
    const enrichedUrl = appendSafeLinkQueryParam(this.originalHref(), this.queryParam());
    this.state.pendingLeaveUrl.set(enrichedUrl);
    this.state.recordLog(`[SafeLinkDirective] Intercettato link → ${enrichedUrl}`);
  }
}

@Directive({
  selector: '[appDemoAuth]',
  standalone: true,
})
export class DemoAuthDirective {
  readonly requiredPermission = input.required<DemoPermission>({ alias: 'appDemoAuth' });
  private readonly state = inject(DirectivesLiveState);
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainerRef = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      if (this.state.activePermission() === this.requiredPermission()) {
        this.viewContainerRef.clear();
        this.viewContainerRef.createEmbeddedView(this.templateRef);
      } else {
        this.viewContainerRef.clear();
      }
    });
  }
}

@Component({
  selector: 'app-directives-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DirectivesLiveState],
  imports: [ReactiveFormsModule, DemoAuthDirective, DemoSafeLinkDirective, DemoLogDirective],
  template: `
    <div
      data-testid="directives-live-canvas"
      class="min-h-[580px] bg-[#161925] text-slate-100 p-6 sm:p-8 space-y-6"
    >
      <!-- Learning Resources with SafeLinkDirective + hostDirectives:[LogDirective] -->
      <div class="rounded-lg bg-[#1f2435] border border-white/10 p-5 space-y-3">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-lg font-bold text-white">Learning Resources</h2>
          <span class="font-mono text-[11px] text-amber-300">
            appSafeLink + hostDirectives: [LogDirective]
          </span>
        </div>
        <p
          appDemoLog
          logTag="Paragrafo Learning Resources"
          class="text-xs sm:text-sm text-slate-300 cursor-pointer hover:text-white transition-colors"
        >
          Helpful resources you might want to use in addition to this course (clicca questo testo o un link per attivare LogDirective).
        </p>

        <ul class="flex flex-wrap gap-2.5 m-0 p-0 list-none">
          @for (link of links; track link.label) {
            <li>
              @if (link.queryParam) {
                <a
                  [href]="link.href"
                  [appDemoSafeLink]="link.queryParam"
                  [originalHref]="link.href"
                  (click)="onLinkClicked(link.label, link.queryParam)"
                  class="inline-flex items-center px-3 py-1.5 rounded bg-indigo-500/20 border border-indigo-400/30 text-xs font-medium text-indigo-200 hover:bg-indigo-500/35 transition-colors"
                >
                  {{ link.label }}
                </a>
              } @else {
                <span class="inline-flex items-center px-3 py-1.5 rounded bg-white/5 border border-white/10 text-xs text-slate-400">
                  {{ link.label }} (senza SafeLink)
                </span>
              }
            </li>
          }
        </ul>

        @if (state.pendingLeaveUrl(); as leaveUrl) {
          <div class="mt-3 rounded border border-amber-400/40 bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs">
              <p class="font-semibold text-amber-200">SafeLinkDirective: conferma uscita simulata</p>
              <p class="font-mono text-[11px] text-amber-100/90 mt-0.5 break-all">{{ leaveUrl }}</p>
            </div>
            <button
              type="button"
              (click)="state.pendingLeaveUrl.set(null)"
              class="px-3 py-1 text-xs font-medium rounded bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              Annulla uscita
            </button>
          </div>
        }
      </div>

      <!-- Auth Form + Structural Directive *appAuth -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="rounded-lg bg-[#1f2435] border border-white/10 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-bold text-white">Authenticate</h3>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="quickLogin('admin')"
                class="px-2 py-1 text-[11px] font-medium rounded bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/35 cursor-pointer"
              >
                Admin
              </button>
              <button
                type="button"
                (click)="quickLogin('user')"
                class="px-2 py-1 text-[11px] font-medium rounded bg-sky-500/20 text-sky-200 hover:bg-sky-500/35 cursor-pointer"
              >
                User
              </button>
              <button
                type="button"
                (click)="quickLogin('guest')"
                class="px-2 py-1 text-[11px] font-medium rounded bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
              >
                Guest
              </button>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="onLogin()" class="space-y-3">
            <div>
              <label for="dir-email" class="block text-xs font-medium text-slate-300 mb-1">
                E-Mail
              </label>
              <input
                id="dir-email"
                type="email"
                formControlName="email"
                placeholder="admin@example.com oppure user@example.com"
                class="w-full rounded bg-slate-950/70 border border-white/15 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label for="dir-password" class="block text-xs font-medium text-slate-300 mb-1">
                Password
              </label>
              <input
                id="dir-password"
                type="password"
                formControlName="password"
                placeholder="admin oppure user"
                class="w-full rounded bg-slate-950/70 border border-white/15 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <button
              type="submit"
              class="w-full py-2 rounded bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Login
            </button>
          </form>
        </div>

        <!-- Structural Directive Output + Log Feed -->
        <div class="space-y-4">
          <div class="rounded-lg bg-[#1f2435] border border-white/10 p-5 space-y-3">
            <h3 class="text-xs font-semibold text-slate-400 tracking-wide">
              Contenuto Protetto da *appAuth
            </h3>

            <p
              *appDemoAuth="'admin'"
              appDemoLog
              logTag="Banner Admin"
              class="rounded-md bg-emerald-500/20 border border-emerald-400/40 px-4 py-3 text-sm font-semibold text-emerald-200 cursor-pointer"
            >
              Only admins should see this!
            </p>
            <p
              *appDemoAuth="'user'"
              class="rounded-md bg-sky-500/20 border border-sky-400/40 px-4 py-3 text-sm font-semibold text-sky-200"
            >
              Regular users should see this!
            </p>
            <p
              *appDemoAuth="'guest'"
              class="rounded-md bg-slate-700/60 border border-slate-500/40 px-4 py-3 text-sm font-semibold text-slate-200"
            >
              Guest users should see this!
            </p>
          </div>

          <div class="rounded-lg bg-slate-950/70 border border-white/10 p-4">
            <p class="text-[11px] font-mono text-slate-400 mb-2">
              Console LogDirective ({{ state.logs().length }})
            </p>
            @if (state.logs().length === 0) {
              <p class="text-xs text-slate-500">
                Clicca un link o un elemento con appLog per vedere il log hostDirectives.
              </p>
            } @else {
              <ul class="space-y-1 font-mono text-[11px] text-emerald-300 m-0 p-0 list-none">
                @for (entry of state.logs(); track $index) {
                  <li class="truncate">{{ entry }}</li>
                }
              </ul>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DirectivesLiveAppComponent {
  readonly state = inject(DirectivesLiveState);
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly links = DEMO_LEARNING_LINKS;

  readonly form = new FormGroup({
    email: new FormControl('admin@example.com', { nonNullable: true }),
    password: new FormControl('admin', { nonNullable: true }),
  });

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick !== this.lastReset) {
        this.lastReset = tick;
        this.resetState();
      }
    });
    this.emitTelemetry(
      '*appAuth="\'guest\'" attivo',
      'AuthDirective usa TemplateRef e ViewContainerRef dentro un effect() reattivo sul segnale activePermission.',
      'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.directive.ts',
    );
  }

  onLogin(): void {
    const raw = this.form.getRawValue();
    const role = authenticateDemoUser(raw.email, raw.password);
    this.state.activePermission.set(role);
    this.state.recordLog(`[AuthService] activePermission → '${role}'`);
    this.emitTelemetry(
      `AuthDirective → *appAuth="'${role}'"`,
      `ViewContainerRef ha ricreato solo la vista del ruolo '${role}' eliminando dal DOM le altre due.`,
      'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.directive.ts',
    );
  }

  quickLogin(role: DemoPermission): void {
    if (role === 'admin') {
      this.form.setValue({ email: 'admin@example.com', password: 'admin' });
    } else if (role === 'user') {
      this.form.setValue({ email: 'user@example.com', password: 'user' });
    } else {
      this.form.setValue({ email: '', password: '' });
    }
    this.onLogin();
  }

  onLinkClicked(label: string, queryParam: string): void {
    this.emitTelemetry(
      'SafeLinkDirective + hostDirectives',
      `Click intercettato su "${label}": aggiunto ?from=${queryParam} e invocata la LogDirective composta.`,
      'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/safe-link.directive.ts',
    );
  }

  private resetState(): void {
    this.state.activePermission.set('guest');
    this.state.logs.set([]);
    this.state.pendingLeaveUrl.set(null);
    this.form.setValue({ email: 'admin@example.com', password: 'admin' });
    this.emitTelemetry(
      'Ripristino stato direttive',
      'Ruolo riportato a guest e console LogDirective svuotata.',
      'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.service.ts',
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Permesso attivo', value: this.state.activePermission() },
        { label: 'Eventi LogDirective', value: `${this.state.logs().length}` },
      ],
    });
  }
}
