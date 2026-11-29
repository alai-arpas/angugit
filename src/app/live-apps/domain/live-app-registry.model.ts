export interface LiveAppSourceLink {
  readonly label: string;
  readonly role: string;
  readonly repoPath: string;
}

export interface LiveAppStat {
  readonly label: string;
  readonly value: string;
}

export interface LiveAppTelemetry {
  readonly pattern: string;
  readonly detail: string;
  readonly sourcePath: string;
  readonly stats: readonly LiveAppStat[];
}

export interface LiveAppEntry {
  readonly sectionId: string;
  readonly shortLabel: string;
  readonly appName: string;
  readonly snapshotName: string;
  readonly subtitle: string;
  readonly description: string;
  readonly studyDocSlug: string;
  readonly concepts: readonly string[];
  readonly sourceLinks: readonly LiveAppSourceLink[];
}

export const LIVE_APPS_REGISTRY: readonly LiveAppEntry[] = [
  {
    sectionId: '02-essentials',
    shortLabel: '02 · EasyTask',
    appName: 'EasyTask',
    snapshotName: '36-localstorage',
    subtitle: 'Task Manager per team con componenti standalone, Signals e persistenza localStorage',
    description:
      'Prima applicazione completa del corso Angular: seleziona un membro del team, aggiungi attività tramite dialog modale, completa i task esistenti e verifica la persistenza automatica su localStorage.',
    studyDocSlug: '02-essentials',
    concepts: [
      'Standalone Components & composizione ad albero',
      'Property Binding [user] & Event Binding (select)',
      'Control Flow moderno @for / @if / @else',
      'Content Projection con <ng-content /> (Card)',
      'DatePipe integrata per la scadenza dei task',
      'Service condiviso con persistenza su localStorage',
    ],
    sourceLinks: [
      {
        label: 'app.component.ts',
        role: 'Root shell & selezione utente',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts',
      },
      {
        label: 'user.component.ts',
        role: 'Card utente con @Input / @Output',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts',
      },
      {
        label: 'tasks.component.ts',
        role: 'Lista attività e apertura dialog',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.component.ts',
      },
      {
        label: 'tasks.service.ts',
        role: 'Stato attività & localStorage',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts',
      },
      {
        label: 'new-task.component.ts',
        role: 'Dialog modale creazione task',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/new-task/new-task.component.ts',
      },
      {
        label: 'card.component.html',
        role: 'Contenitore condiviso <ng-content />',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/shared/card/card.component.html',
      },
    ],
  },
  {
    sectionId: '04-essentials-practice',
    shortLabel: '04 · Investment',
    appName: 'Investment Calculator',
    snapshotName: '15-migrating-to-modules',
    subtitle: 'Calcolatore di interesse composto anno per anno con Signals e CurrencyPipe',
    description:
      'Applicazione pratica guidata del corso: inserisci capitale iniziale, versamento annuale, rendimento atteso e durata per calcolare la crescita composta anno per anno con formattazione CurrencyPipe.',
    studyDocSlug: '04-essentials-practice',
    concepts: [
      'Form reattivo con 4 input numerici tipizzati',
      'Calcolo deterministico in InvestmentService + Signal resultData',
      'Rendering tabellare condizionale @if / @else + @for',
      'CurrencyPipe per importi formattati con cifre tabellari',
      'Separazione tra UserInputComponent e InvestmentResultsComponent',
    ],
    sourceLinks: [
      {
        label: 'investment.service.ts',
        role: 'Formula interesse composto & signal()',
        repoPath: 'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/investment.service.ts',
      },
      {
        label: 'user-input.component.ts',
        role: 'Form parametri investimento',
        repoPath: 'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/user-input/user-input.component.ts',
      },
      {
        label: 'investment-results.component.html',
        role: 'Tabella annuale con CurrencyPipe',
        repoPath: 'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/investment-results/investment-results.component.html',
      },
      {
        label: 'app.module.ts',
        role: 'Migrazione finale a NgModule',
        repoPath: 'code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/app.module.ts',
      },
    ],
  },
  {
    sectionId: '06-cmp-deep-dive',
    shortLabel: '06 · Model 2-Way',
    appName: 'Custom 2-Way Binding (model)',
    snapshotName: '21-custom-2w-binding-model-fn',
    subtitle: 'Binding bidirezionale custom con model.required() tra componente padre e rettangolo figlio',
    description:
      'Esperimento interattivo della sezione Components Deep Dive: modifica larghezza e altezza dal padre e clicca sul rettangolo rosso per osservare l’aggiornamento bidirezionale generato da model.required() nel figlio.',
    studyDocSlug: '06-cmp-deep-dive',
    concepts: [
      'Signal model.required() al posto della coppia @Input + @Output',
      'Sintassi banana-in-a-box [(size)]="rectSize" su componenti custom',
      'Flusso dati bidirezionale sincronizzato senza EventEmitter manuale',
      'Style binding dinamico [style.width.px] e [style.height.px]',
    ],
    sourceLinks: [
      {
        label: 'rect.component.ts',
        role: 'model.required() e onReset()',
        repoPath: 'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts',
      },
      {
        label: 'rect.component.html',
        role: 'Style binding dinamico & click reset',
        repoPath: 'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.html',
      },
      {
        label: 'app.component.html',
        role: 'Binding [(size)]="rectSize"',
        repoPath: 'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/app.component.html',
      },
    ],
  },
  {
    sectionId: '07-directives-deep-dive',
    shortLabel: '07 · Directives',
    appName: 'Auth & SafeLink Directives',
    snapshotName: '05-hostdirectives',
    subtitle: 'Direttiva strutturale *appAuth, attribute directive SafeLink e composizione hostDirectives',
    description:
      'Metti alla prova in diretta le tre direttive della sezione 07: cambia ruolo (admin/user/guest) per osservare *appAuth manipolare il DOM con ViewContainerRef e clicca i link protetti da SafeLinkDirective + hostDirectives.',
    studyDocSlug: '07-directives-deep-dive',
    concepts: [
      'Structural Directive custom con TemplateRef + ViewContainerRef + effect()',
      'Attribute Directive a[appSafeLink] con host listener sul click',
      'Composizione hostDirectives: [LogDirective] senza ereditarietà',
      'AuthService basato su signal<Permission> reattivo',
    ],
    sourceLinks: [
      {
        label: 'auth.directive.ts',
        role: 'Direttiva strutturale *appAuth',
        repoPath: 'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.directive.ts',
      },
      {
        label: 'safe-link.directive.ts',
        role: 'Attribute directive + hostDirectives',
        repoPath: 'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/safe-link.directive.ts',
      },
      {
        label: 'log.directive.ts',
        role: 'Direttiva componibile di logging',
        repoPath: 'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/log.directive.ts',
      },
      {
        label: 'auth.service.ts',
        role: 'Signal activePermission',
        repoPath: 'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.service.ts',
      },
    ],
  },
  {
    sectionId: '08-pipes-deep-dive',
    shortLabel: '08 · Pipes',
    appName: 'Temperature & Sort Pipes',
    snapshotName: '06-finished',
    subtitle: 'Custom TemperaturePipe parametrizzata, DatePipe e SortPipe su serie storiche',
    description:
      'Esplora le pipe personalizzate di Angular: converti in diretta le temperature delle città tra °C e °F con parametri multipli e riordina o resetta le 15 rilevazioni storiche di Berlino.',
    studyDocSlug: '08-pipes-deep-dive',
    concepts: [
      'Custom @Pipe con PipeTransform e parametri opzionali (inputType, outputType)',
      'Built-in DatePipe con formato medium',
      'SortPipe su array con gestione immutabile dei riferimenti',
      'Differenza tra pure pipe (default) e impure pipe (pure: false)',
    ],
    sourceLinks: [
      {
        label: 'temperature.pipe.ts',
        role: 'Pipe custom di conversione °C / °F',
        repoPath: 'code-snapshots/08-pipes-deep-dive/06-finished/src/app/temperature.pipe.ts',
      },
      {
        label: 'sort.pipe.ts',
        role: 'Pipe di ordinamento asc/desc',
        repoPath: 'code-snapshots/08-pipes-deep-dive/06-finished/src/app/sort.pipe.ts',
      },
      {
        label: 'app.component.ts',
        role: 'Dati temperature e reset a 18°C',
        repoPath: 'code-snapshots/08-pipes-deep-dive/06-finished/src/app/app.component.ts',
      },
      {
        label: 'app.component.html',
        role: 'Applicazione pipe nel template',
        repoPath: 'code-snapshots/08-pipes-deep-dive/06-finished/src/app/app.component.html',
      },
    ],
  },
  {
    sectionId: '09-services-deep-dive',
    shortLabel: '09 · Services & DI',
    appName: 'Tasks Board & DI Tokens',
    snapshotName: '06-finished',
    subtitle: 'Dependency Injection gerarchica, InjectionToken custom e service-in-service con LoggingService',
    description:
      'Crea attività, cambia il loro stato (Open / In-Progress / Completed), filtra la lista tramite opzioni iniettate con InjectionToken e osserva il log in tempo reale di LoggingService.',
    studyDocSlug: '09-services-deep-dive',
    concepts: [
      'Custom InjectionToken (TASK_STATUS_OPTIONS) con provider useValue',
      'ElementInjector scoped a livello componente (providers: [...])',
      'Iniezione di un servizio dentro un altro (LoggingService in TasksService)',
      'Signal incapsulato via asReadonly() e vista filtrata con computed()',
    ],
    sourceLinks: [
      {
        label: 'task.model.ts',
        role: 'InjectionToken TASK_STATUS_OPTIONS & provider',
        repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts',
      },
      {
        label: 'tasks.service.ts',
        role: 'Stato task con signal e LoggingService',
        repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks.service.ts',
      },
      {
        label: 'tasks-list.component.ts',
        role: 'Filtro reattivo e provider locale',
        repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks-list/tasks-list.component.ts',
      },
      {
        label: 'logging.service.ts',
        role: 'Service condiviso di logging',
        repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/app/logging.service.ts',
      },
    ],
  },
  {
    sectionId: '10-change-detection',
    shortLabel: '10 · Zoneless CD',
    appName: 'Change Detection & Zoneless Lab',
    snapshotName: '08-zoneless',
    subtitle: 'Counter e Messages con ChangeDetectionStrategy.OnPush, Signals e modalità Zoneless',
    description:
      'Confronta in tempo reale la propagazione della Change Detection tra OnPush + Signals (Zoneless) e Default (Zone.js) cliccando Counter, Messages e un setTimeout asincrono.',
    studyDocSlug: '10-change-detection',
    concepts: [
      'ChangeDetectionStrategy.OnPush sui componenti foglia',
      'Notifiche fine-grained tramite Signals senza Zone.js',
      'Isolamento dei rami dell’albero (Counter vs MessagesList)',
      'Assenza di re-render superflui su setTimeout senza mutazione di stato',
    ],
    sourceLinks: [
      {
        label: 'counter.component.ts',
        role: 'Counter OnPush con signal() e timer',
        repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/app/counter/counter.component.ts',
      },
      {
        label: 'messages.service.ts',
        role: 'Stato condiviso basato su signal readonly',
        repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages.service.ts',
      },
      {
        label: 'messages-list.component.ts',
        role: 'Sottoscrizione automatica ai signals in OnPush',
        repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages-list/messages-list.component.ts',
      },
      {
        label: 'info-message.component.ts',
        role: 'Componente foglia OnPush di debug',
        repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/app/info-message/info-message.component.ts',
      },
    ],
  },
  {
    sectionId: '11-rxjs',
    shortLabel: '11 · RxJS',
    appName: 'RxJS & Signal Interop',
    snapshotName: '06-deep-dive',
    subtitle: 'Stream RxJS, operatori pipe(map), toObservable(), toSignal() e Custom Observable con DestroyRef',
    description:
      'Interagisci con tre stream RxJS in parallelo: osserva la conversione bidirezionale tra Signals e Observables e avvia il Custom Observable fino all’evento complete().',
    studyDocSlug: '11-rxjs',
    concepts: [
      'Interoperabilità @angular/core/rxjs-interop: toObservable() e toSignal()',
      'Operatori RxJS pipe(map(...)) su interval(1000)',
      'Creazione manuale di new Observable(subscriber) con next() e complete()',
      'Pulizia automatica delle sottoscrizioni tramite DestroyRef.onDestroy()',
    ],
    sourceLinks: [
      {
        label: 'app.component.ts',
        role: 'toObservable, toSignal, customInterval$ & DestroyRef',
        repoPath: 'code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.ts',
      },
      {
        label: 'app.component.html',
        role: 'Template contatore click e intervalSignal',
        repoPath: 'code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.html',
      },
    ],
  },
  {
    sectionId: '12-http',
    shortLabel: '12 · PlacePicker',
    appName: 'PlacePicker (HTTP & Interceptors)',
    snapshotName: '12-interceptors',
    subtitle: 'HttpClient GET/PUT/DELETE, Optimistic UI con rollback automatico, ErrorService e HTTP Interceptor',
    description:
      'Seleziona e rimuovi mete di viaggio con aggiornamento ottimistico immediato: attiva "Simula HTTP 500" per osservare catchError() ripristinare lo stato precedente e aprire l’avviso di ErrorService.',
    studyDocSlug: '12-http',
    concepts: [
      'HttpClient con provideHttpClient(withInterceptors([...]))',
      'Optimistic UI updates con salvataggio di prevPlaces e rollback su catchError()',
      'Gestione centralizzata degli errori tramite ErrorService basato su signal',
      'Functional HTTP Interceptor per tracciare richieste e risposte in uscita',
    ],
    sourceLinks: [
      {
        label: 'places.service.ts',
        role: 'GET/PUT/DELETE + optimistic update & rollback',
        repoPath: 'code-snapshots/12-http/12-interceptors/src/app/places/places.service.ts',
      },
      {
        label: 'error.service.ts',
        role: 'Stato globale errori reattivo',
        repoPath: 'code-snapshots/12-http/12-interceptors/src/app/shared/error.service.ts',
      },
      {
        label: 'available-places.component.ts',
        role: 'Caricamento luoghi disponibili con loading/error state',
        repoPath: 'code-snapshots/12-http/12-interceptors/src/app/places/available-places/available-places.component.ts',
      },
      {
        label: 'user-places.component.ts',
        role: 'Lista preferiti reattiva da PlacesService',
        repoPath: 'code-snapshots/12-http/12-interceptors/src/app/places/user-places/user-places.component.ts',
      },
    ],
  },
  {
    sectionId: '13-forms',
    shortLabel: '13 · Forms',
    appName: 'Reactive Signup & Login Forms',
    snapshotName: '16-multi-input-validator',
    subtitle: 'Typed Reactive Forms, nested FormGroup, FormArray, cross-field equalValues e Async Validator',
    description:
      'Sperimenta entrambi i form della sezione 13: verifica il validatore multi-input equalValues su Password/Confirm Password e testa il validatore asincrono emailIsUnique inserendo test@example.com.',
    studyDocSlug: '13-forms',
    concepts: [
      'Typed Reactive Forms (FormGroup, FormControl, FormArray)',
      'Cross-field multi-input validator equalValues() su FormGroup annidato',
      'Custom sync validator (mustContainQuestionMark) e async validator (emailIsUnique)',
      'Gestione reattiva di status, touched, dirty e reset() completo',
    ],
    sourceLinks: [
      {
        label: 'signup.component.ts',
        role: 'FormGroup annidati, FormArray & equalValues()',
        repoPath: 'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts',
      },
      {
        label: 'signup.component.html',
        role: 'Template Reactive Signup',
        repoPath: 'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.html',
      },
      {
        label: 'login.component.ts',
        role: 'Async validator emailIsUnique & valueChanges debounce',
        repoPath: 'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/login/login.component.ts',
      },
    ],
  },
  {
    sectionId: '14-routing',
    shortLabel: '14 · Routing',
    appName: 'Routed EasyTask & Guards',
    snapshotName: '17-fixes',
    subtitle: 'Rotte annidate /users/:userId/tasks, Query Params ?order=asc|desc, ResolveFn e CanDeactivateFn',
    description:
      'Esplora il routing avanzato di Angular: cambia utente, ordina i task tramite query param ?order=asc|desc, testa la rotta wildcard 404 (**) e fai scattare la guardia canDeactivate lasciando /tasks/new con dati non salvati.',
    studyDocSlug: '14-routing',
    concepts: [
      'Nested child routes (/users/:userId/tasks e /tasks/new) + wildcard **',
      'Query Parameters reattivi (?order=asc|desc) con ResolveFn',
      'Route Title dinamico tramite funzione resolveTitle',
      'Functional Guard CanDeactivateFn (canLeaveEditPage) su form con bozza',
    ],
    sourceLinks: [
      {
        label: 'app.routes.ts',
        role: 'Rotte root, canMatch, resolveTitle & wildcard 404',
        repoPath: 'code-snapshots/14-routing/17-fixes/src/app/app.routes.ts',
      },
      {
        label: 'users.routes.ts',
        role: 'Child routes, resolveUserTasks & canDeactivate',
        repoPath: 'code-snapshots/14-routing/17-fixes/src/app/users/users.routes.ts',
      },
      {
        label: 'tasks.component.ts',
        role: 'Resolver resolveUserTasks con ordinamento asc/desc',
        repoPath: 'code-snapshots/14-routing/17-fixes/src/app/tasks/tasks.component.ts',
      },
      {
        label: 'new-task.component.ts',
        role: 'Guardia canLeaveEditPage & Router.navigate replaceUrl',
        repoPath: 'code-snapshots/14-routing/17-fixes/src/app/tasks/new-task/new-task.component.ts',
      },
    ],
  },
  {
    sectionId: '15-lazy-loading',
    shortLabel: '15 · @defer',
    appName: 'Deferrable Views (@defer)',
    snapshotName: '06-deferrable-views-finished',
    subtitle: 'Caricamento differito reale con @defer (on interaction; prefetch on hover), @placeholder e @loading',
    description:
      'Sperimenta il code-splitting nativo di Angular nei template: passa il mouse sul trigger per eseguire prefetch on hover e clicca per scaricare e montare il chunk lazy di OfferPreview con countdown RxJS.',
    studyDocSlug: '15-lazy-loading',
    concepts: [
      'Blocco @defer (on interaction) con code-splitting automatico del bundle',
      'Prefetching intelligente tramite prefetch on hover',
      'Stati dichiarativi @placeholder e @loading (minimum 150ms)',
      'Countdown RxJS con timer(), take(), AsyncPipe e finalize()',
    ],
    sourceLinks: [
      {
        label: 'welcome.component.html',
        role: 'Blocco @defer (on interaction; prefetch on hover)',
        repoPath: 'code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/welcome/welcome.component.html',
      },
      {
        label: 'offer-preview.component.ts',
        role: 'Componente lazy con timer RxJS e offerExpired',
        repoPath: 'code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/offer-preview/offer-preview.component.ts',
      },
      {
        label: 'offer-preview.component.html',
        role: 'Barra progresso e AsyncPipe del countdown',
        repoPath: 'code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/offer-preview/offer-preview.component.html',
      },
    ],
  },
];

export function findLiveAppBySectionId(sectionId: string | null | undefined): LiveAppEntry | null {
  if (!sectionId) return null;
  return LIVE_APPS_REGISTRY.find((entry) => entry.sectionId === sectionId) ?? null;
}

export function hasLiveApp(sectionId: string | null | undefined): boolean {
  return findLiveAppBySectionId(sectionId) !== null;
}
