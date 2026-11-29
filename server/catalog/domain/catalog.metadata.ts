/**
 * @file Metadati didattici in italiano delle 15 sezioni del corso Angular.
 * @boundedContext Catalog
 * @layer Domain (TypeScript puro)
 *
 * Arricchisce l'albero tecnico del repository GitHub con titoli, livelli,
 * aree tematiche, concetti chiave e riferimenti alle schede di studio locali.
 */

/** Area tematica del percorso formativo Angular. */
export type CourseTrack =
  | 'Fondamenti'
  | 'Componenti & UI'
  | 'Architettura & Stato'
  | 'Dati, Form & Routing'
  | 'Performance & Produzione';

/** Descrittore didattico statico associato a una singola cartella di `code-snapshots/`. */
export interface SectionDidacticMeta {
  id: string;
  order: number;
  title: string;
  track: CourseTrack;
  level: 'Base' | 'Intermedio' | 'Avanzato';
  summary: string;
  keyConcepts: string[];
  studyDocSlug: string;
  preferredFinalSnapshot?: string;
}

/** Dizionario indicizzato per `sectionId` (es. `02-essentials`) usato dalla policy {@link buildCatalogFromTree}. */
export const SECTION_DIDACTIC_METADATA: Record<string, SectionDidacticMeta> = {
  '02-essentials': {
    id: '02-essentials',
    order: 2,
    title: 'Angular Essentials — Standalone, Componenti & Signals',
    track: 'Fondamenti',
    level: 'Base',
    summary:
      'Costruzione dell’app EasyTrack con componenti standalone, data binding, Input/Output, @for/@if, proiezione ng-content, pipe, servizi con inject() e persistenza su localStorage.',
    keyConcepts: [
      'Standalone Components',
      'Property & Event Binding',
      'Signals & computed()',
      'Input / Output & Two-Way Binding',
      'Control Flow @for / @if',
      'Servizi & inject()',
    ],
    studyDocSlug: '02-essentials',
    preferredFinalSnapshot: '36-localstorage',
  },
  '03-essentials-modules': {
    id: '03-essentials-modules',
    order: 3,
    title: 'Lavorare con gli NgModules',
    track: 'Fondamenti',
    level: 'Base',
    summary:
      'Migrazione e strutturazione dell’app EasyTrack tramite NgModules multipli (AppModule, SharedModule, TasksModule) per comprendere codebase Angular legacy e ibride.',
    keyConcepts: [
      '@NgModule declarations & exports',
      'BrowserModule vs CommonModule',
      'SharedModule & Feature Modules',
      'Interoperabilità Standalone ↔ NgModule',
    ],
    studyDocSlug: '03-essentials-modules',
    preferredFinalSnapshot: '04-multiple-modules',
  },
  '04-essentials-practice': {
    id: '04-essentials-practice',
    order: 4,
    title: 'Pratica Guidata — Investment Calculator',
    track: 'Fondamenti',
    level: 'Base',
    summary:
      'Progetto pratico completo: calcolatore di investimenti reattivo con form, servizio di calcolo tipizzato, signals condivisi, pipe valuta e confronto con versione a moduli.',
    keyConcepts: [
      'Architettura multi-componente',
      'Modelli TypeScript dedicati',
      'Stato reattivo con Signals nei servizi',
      'Formattazione con CurrencyPipe',
    ],
    studyDocSlug: '04-essentials-practice',
    preferredFinalSnapshot: '15-migrating-to-modules',
  },
  '05-debugging': {
    id: '05-debugging',
    order: 5,
    title: 'Debugging di Applicazioni Angular',
    track: 'Fondamenti',
    level: 'Base',
    summary:
      'Diagnosi di errori di compilazione template, errori runtime, source map nel browser e ispezione dell’albero componenti e injector tramite Angular DevTools.',
    keyConcepts: [
      'Lettura errori Angular Compiler',
      'Breakpoints & Source Maps',
      'Angular DevTools Inspector',
      'Verifica stato componenti',
    ],
    studyDocSlug: '05-debugging',
    preferredFinalSnapshot: '02-finished',
  },
  '06-cmp-deep-dive': {
    id: '06-cmp-deep-dive',
    order: 6,
    title: 'Components & Templates — Deep Dive',
    track: 'Componenti & UI',
    level: 'Intermedio',
    summary:
      'Proiezione multi-slot, ViewEncapsulation, host bindings, ViewChild/ContentChild, lifecycle hooks, DestroyRef, afterRender, effect() e custom two-way binding con model().',
    keyConcepts: [
      'ng-content multi-slot & ngProjectAs',
      'Host Elements & ViewEncapsulation',
      'viewChild() / contentChild() Signals',
      'Lifecycle & DestroyRef',
      'effect() & Custom model() Binding',
    ],
    studyDocSlug: '06-cmp-deep-dive',
    preferredFinalSnapshot: '21-custom-2w-binding-model-fn',
  },
  '07-directives-deep-dive': {
    id: '07-directives-deep-dive',
    order: 7,
    title: 'Directives — Deep Dive & Host Directives',
    track: 'Componenti & UI',
    level: 'Intermedio',
    summary:
      'Creazione di attribute directive personalizzate, structural directive con TemplateRef/ViewContainerRef, dependency injection nelle direttive e composizione tramite hostDirectives.',
    keyConcepts: [
      'Attribute Directives & Host Listeners',
      'Structural Directives (TemplateRef)',
      'DI dentro le Direttive',
      'Directive Composition API (hostDirectives)',
    ],
    studyDocSlug: '07-directives-deep-dive',
    preferredFinalSnapshot: '05-hostdirectives',
  },
  '08-pipes-deep-dive': {
    id: '08-pipes-deep-dive',
    order: 8,
    title: 'Trasformare Valori con le Pipes',
    track: 'Componenti & UI',
    level: 'Intermedio',
    summary:
      'Implementazione di custom pipes (TemperaturePipe, SortPipe), parametri multipli, pipe pure vs impure e implicazioni prestazionali sulla Change Detection.',
    keyConcepts: [
      'PipeTransform & @Pipe standalone',
      'Parametri configurabili',
      'Pure vs Impure Pipes',
      'Immutabilità con SortPipe',
    ],
    studyDocSlug: '08-pipes-deep-dive',
    preferredFinalSnapshot: '06-finished',
  },
  '09-services-deep-dive': {
    id: '09-services-deep-dive',
    order: 9,
    title: 'Services & Dependency Injection Gerarchica',
    track: 'Architettura & Stato',
    level: 'Intermedio',
    summary:
      'Albero degli injector (Root, Environment, Element), registrazione con providedIn vs providers locali, InjectionToken personalizzati e iniezione di valori non-classe.',
    keyConcepts: [
      'Root vs Element Injector',
      'Resolution Modifiers & Gerarchia',
      'InjectionToken personalizzati',
      'Servizi che iniettano altri servizi',
    ],
    studyDocSlug: '09-services-deep-dive',
    preferredFinalSnapshot: '06-finished',
  },
  '10-change-detection': {
    id: '10-change-detection',
    order: 10,
    title: 'Change Detection — OnPush, Signals & Zoneless',
    track: 'Architettura & Stato',
    level: 'Avanzato',
    summary:
      'Meccanismo di Zone.js e zone pollution, strategia ChangeDetectionStrategy.OnPush, trigger manuali con ChangeDetectorRef/AsyncPipe e transizione a Angular Zoneless tramite Signals.',
    keyConcepts: [
      'Zone.js & Zone Pollution',
      'ChangeDetectionStrategy.OnPush',
      'Signals & Fine-Grained Reactivity',
      'provideExperimentalZonelessChangeDetection()',
    ],
    studyDocSlug: '10-change-detection',
    preferredFinalSnapshot: '08-zoneless',
  },
  '11-rxjs': {
    id: '11-rxjs',
    order: 11,
    title: 'RxJS & Observables — Flussi Reattivi',
    track: 'Dati, Form & Routing',
    level: 'Intermedio',
    summary:
      'Creazione e sottoscrizione di Observable, operatori pipeable (map, filter), gestione cleanup con DestroyRef e ponte bidirezionale tra RxJS e Signals (toObservable / toSignal).',
    keyConcepts: [
      'Observable vs Signal',
      'Operatori pipeable (map, tap)',
      'Cleanup sottoscrizioni con DestroyRef',
      'toObservable() & toSignal()',
    ],
    studyDocSlug: '11-rxjs',
    preferredFinalSnapshot: '06-deep-dive',
  },
  '12-http': {
    id: '12-http',
    order: 12,
    title: 'HTTP Requests, Gestione Errori & Interceptors',
    track: 'Dati, Form & Routing',
    level: 'Intermedio',
    summary:
      'Integrazione con backend REST tramite provideHttpClient(), richieste GET/PUT/DELETE, stati di caricamento, optimistic updates con rollback, error service centralizzato e HttpInterceptorFn.',
    keyConcepts: [
      'provideHttpClient(withInterceptors(...))',
      'Optimistic Updates & Rollback',
      'Gestione errori centralizzata',
      'Functional HTTP Interceptors',
    ],
    studyDocSlug: '12-http',
    preferredFinalSnapshot: '12-interceptors',
  },
  '13-forms': {
    id: '13-forms',
    order: 13,
    title: 'Template-Driven & Reactive Forms',
    track: 'Dati, Form & Routing',
    level: 'Intermedio',
    summary:
      'Gestione input utente con entrambi gli approcci Angular: FormGroup, FormControl, FormArray, validatori sincroni, asincroni e multi-campo per form complessi tipizzati.',
    keyConcepts: [
      'Template-Driven vs Reactive Forms',
      'FormGroup, FormControl & FormArray',
      'Validatori custom e asincroni',
      'Cross-field Multi-Input Validators',
    ],
    studyDocSlug: '13-forms',
    preferredFinalSnapshot: '16-multi-input-validator',
  },
  '14-routing': {
    id: '14-routing',
    order: 14,
    title: 'Routing, Route Params, Resolvers & Guards',
    track: 'Dati, Form & Routing',
    level: 'Avanzato',
    summary:
      'Applicazioni multi-vista con RouterOutlet, parametri dinamici come Component Inputs, rotte annidate, query params, data & title resolvers e guardie funzionali canMatch / canDeactivate.',
    keyConcepts: [
      'withComponentInputBinding()',
      'Nested Routes & Query Params',
      'Functional Route Resolvers',
      'Guards (canMatch, canDeactivate)',
    ],
    studyDocSlug: '14-routing',
    preferredFinalSnapshot: '17-fixes',
  },
  '15-lazy-loading': {
    id: '15-lazy-loading',
    order: 15,
    title: 'Code Splitting, Lazy Loading & @defer',
    track: 'Performance & Produzione',
    level: 'Avanzato',
    summary:
      'Riduzione del bundle iniziale con loadComponent / loadChildren a livello di rotta e caricamento differito dichiarativo nel template tramite blocchi @defer, @placeholder e @loading.',
    keyConcepts: [
      'Route-level Lazy Loading',
      'loadComponent() & loadChildren()',
      'Deferrable Views (@defer)',
      'Trigger on viewport / on interaction',
    ],
    studyDocSlug: '15-lazy-loading',
    preferredFinalSnapshot: '06-deferrable-views-finished',
  },
  '16-deployment': {
    id: '16-deployment',
    order: 16,
    title: 'Deployment, SSR, Hydration & Resolver Signals',
    track: 'Performance & Produzione',
    level: 'Avanzato',
    summary:
      'Build di produzione ottimizzata, Server-Side Rendering (SSR) con app.config.server.ts, prerendering statico e gestione moderna dei resolver reattivi.',
    keyConcepts: [
      'Production Build & Budgets',
      'SSR & main.server.ts',
      'Hydration & Static Prerendering',
      'Configurazione app.config.server.ts',
    ],
    studyDocSlug: '16-deployment',
    preferredFinalSnapshot: '04-resolver-to-signals',
  },
};
