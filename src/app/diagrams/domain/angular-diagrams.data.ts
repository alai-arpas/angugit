import { DiagramDefinition } from './diagram.model';

export const ANGULAR_DIAGRAMS: readonly DiagramDefinition[] = [
  {
    id: 'course-architecture',
    shortTitle: 'Mappa Corso & Architettura',
    category: 'Visione Generale',
    root: {
      id: 'course-architecture-root',
      title: 'Mappa del Percorso & Architettura Angular Moderna',
      subtitle:
        'Dallo bootstrap standalone fino a SSR e Clean Architecture: clicca un nodo per ispezionarlo o fai drill-down.',
      canvasWidth: 1020,
      canvasHeight: 540,
      nodes: [
        {
          id: 'bootstrap',
          kicker: 'Ingresso App',
          label: 'Bootstrap & AppConfig',
          summary: 'bootstrapApplication() + provideRouter + provideHttpClient',
          details:
            'Ogni applicazione Angular moderna parte da bootstrapApplication(AppComponent, appConfig) senza NgModule obbligatori. Qui si registrano router, HttpClient con interceptor e modalità zoneless o SSR.',
          takeaways: [
            'Configurazione dichiarativa centralizzata in app.config.ts',
            'Tree-shaking naturale grazie alle funzioni provide*()',
            'Estendibile lato server con app.config.server.ts',
          ],
          x: 40,
          y: 195,
          width: 220,
          height: 118,
          tone: 'crimson',
          studyDocSlug: '02-essentials',
          fileLinks: [
            {
              label: '16-deployment / app.config.ts',
              repoPath: 'code-snapshots/16-deployment/04-resolver-to-signals/src/app/app.config.ts',
            },
            {
              label: '10-change-detection / main.ts (Zoneless)',
              repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/main.ts',
            },
          ],
          drillDownGraph: {
            id: 'bootstrap-layers',
            title: 'Drill-down: Layer Clean Architecture in Angular',
            subtitle:
              'Separazione DDD tra Presentation, Application (Facade + Signals), Domain puro e Infrastructure.',
            canvasWidth: 960,
            canvasHeight: 420,
            nodes: [
              {
                id: 'layer-presentation',
                kicker: 'UI Layer',
                label: 'Presentation (OnPush)',
                summary: 'Componenti standalone sottili e accessibili',
                details:
                  'Riceve dati via Signals dalle Facade e delega ogni azione utente a metodi espliciti. Zero chiamate HTTP dirette o business logic.',
                takeaways: [
                  'ChangeDetectionStrategy.OnPush ovunque',
                  'Template leggibili con @if / @for',
                ],
                x: 40,
                y: 145,
                width: 210,
                height: 118,
                tone: 'crimson',
                fileLinks: [
                  {
                    label: '02-essentials / app.component.ts',
                    repoPath:
                      'code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts',
                  },
                ],
              },
              {
                id: 'layer-application',
                kicker: 'Orchestration',
                label: 'Application (Facade & Port)',
                summary: 'Signals Store, Use Case e InjectionToken',
                details:
                  'Coordina i casi d’uso, espone stato in sola lettura con asReadonly() e dipende solo da contratti astratti (Port) iniettati tramite InjectionToken.',
                takeaways: [
                  'Stato prevedibile basato su Signals',
                  'Disaccoppiamento totale dagli adapter HTTP',
                ],
                x: 350,
                y: 65,
                width: 230,
                height: 118,
                tone: 'indigo',
                fileLinks: [
                  {
                    label: '09-services / task.model.ts (InjectionToken)',
                    repoPath:
                      'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts',
                  },
                ],
              },
              {
                id: 'layer-domain',
                kicker: 'Core Puro',
                label: 'Domain (100% TS Puro)',
                summary: 'Entità, regole e calcoli senza @angular/*',
                details:
                  'Zero import dal framework: testabile in pochi millisecondi con node:test e riutilizzabile indipendentemente dalla UI.',
                takeaways: ['Zero dipendenze da Angular', 'Test unitari deterministici'],
                x: 680,
                y: 65,
                width: 220,
                height: 118,
                tone: 'emerald',
                fileLinks: [
                  {
                    label: '02-essentials / task.model.ts',
                    repoPath:
                      'code-snapshots/02-essentials/36-localstorage/src/app/tasks/task/task.model.ts',
                  },
                ],
              },
              {
                id: 'layer-infra',
                kicker: 'Adapter',
                label: 'Infrastructure (HTTP)',
                summary: 'HttpClient, Interceptors, Markdown sanitizer',
                details:
                  'Implementa le Port dell’Application layer comunicando con API REST, localStorage o librerie esterne confinate.',
                takeaways: ['HttpInterceptorFn centralizzati', 'Sanitizzazione HTML con DOMPurify'],
                x: 350,
                y: 245,
                width: 230,
                height: 118,
                tone: 'slate',
                fileLinks: [
                  {
                    label: '12-http / places.service.ts',
                    repoPath:
                      'code-snapshots/12-http/12-interceptors/src/app/places/places.service.ts',
                  },
                ],
              },
            ],
            edges: [
              { id: 'e-pa', from: 'layer-presentation', to: 'layer-application', label: 'Signals & Actions' },
              { id: 'e-ad', from: 'layer-application', to: 'layer-domain', label: 'Regole pure' },
              { id: 'e-ai', from: 'layer-application', to: 'layer-infra', label: 'InjectionToken Port', dashed: true },
            ],
          },
        },
        {
          id: 'ui-layer',
          kicker: 'Sezioni 02–08',
          label: 'Componenti, Direttive & Pipe',
          summary: 'Standalone UI, proiezione, hostDirectives e custom pipes',
          details:
            'Costituisce il blocco visivo dell’applicazione: componenti standalone componibili con ng-content, direttive di attributo/strutturali e pipe pure per trasformazioni nel template.',
          takeaways: [
            'Nuovo control flow @if / @for con track obbligatorio',
            'hostDirectives per comporre comportamenti senza ereditarietà',
            'Custom model() per two-way binding leggero',
          ],
          x: 350,
          y: 45,
          width: 250,
          height: 122,
          tone: 'indigo',
          studyDocSlug: '06-cmp-deep-dive',
          fileLinks: [
            {
              label: '06-cmp-deep-dive / rect.component.ts',
              repoPath:
                'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts',
            },
            {
              label: '07-directives / safe-link.directive.ts',
              repoPath:
                'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/safe-link.directive.ts',
            },
            {
              label: '08-pipes / temperature.pipe.ts',
              repoPath: 'code-snapshots/08-pipes-deep-dive/06-finished/src/app/temperature.pipe.ts',
            },
          ],
        },
        {
          id: 'state-di',
          kicker: 'Sezioni 09–10',
          label: 'DI Gerarchica & Change Detection',
          summary: 'Servizi, InjectionToken, OnPush e Zoneless',
          details:
            'Controlla come lo stato viene condiviso tra componenti tramite l’albero degli injector e come Angular aggiorna il DOM in modo chirurgico grazie ai Signals.',
          takeaways: [
            'providedIn: "root" vs Element Injector locale',
            'OnPush riduce drasticamente i controlli inutili',
            'Zoneless elimina il sovraccarico di Zone.js',
          ],
          x: 350,
          y: 205,
          width: 250,
          height: 122,
          tone: 'emerald',
          studyDocSlug: '09-services-deep-dive',
          fileLinks: [
            {
              label: '09-services / tasks.service.ts',
              repoPath:
                'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks.service.ts',
            },
            {
              label: '10-change-detection / counter.component.ts',
              repoPath:
                'code-snapshots/10-change-detection/08-zoneless/src/app/counter/counter.component.ts',
            },
          ],
        },
        {
          id: 'data-routing',
          kicker: 'Sezioni 11–14',
          label: 'RxJS, HTTP, Forms & Routing',
          summary: 'Stream asincroni, interceptors, Reactive Forms e guards',
          details:
            'Collega l’app al mondo esterno e gestisce la navigazione multi-vista: HttpClient con interceptor funzionali, Reactive Forms tipizzati e rotte con resolvers e guards.',
          takeaways: [
            'toSignal() e toObservable() uniscono RxJS e Signals',
            'FormGroup / FormArray con validatori cross-field',
            'withComponentInputBinding() semplifica i parametri di rotta',
          ],
          x: 350,
          y: 370,
          width: 250,
          height: 122,
          tone: 'amber',
          studyDocSlug: '12-http',
          fileLinks: [
            {
              label: '12-http / main.ts (Interceptors)',
              repoPath: 'code-snapshots/12-http/12-interceptors/src/main.ts',
            },
            {
              label: '13-forms / signup.component.ts',
              repoPath:
                'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts',
            },
            {
              label: '14-routing / app.routes.ts',
              repoPath: 'code-snapshots/14-routing/17-fixes/src/app/app.routes.ts',
            },
          ],
        },
        {
          id: 'perf-deploy',
          kicker: 'Sezioni 15–16',
          label: 'Lazy Loading, @defer & SSR',
          summary: 'Code splitting, Deferrable Views e build di produzione',
          details:
            'Ottimizza il tempo di avvio con chunk caricati su richiesta (loadComponent, @defer) e prepara il rilascio SPA o Server-Side Rendering con Hydration.',
          takeaways: [
            '@defer (on viewport / on interaction) con @placeholder',
            'SSR configurabile con provideServerRendering()',
            'Bundle budgets controllati in angular.json',
          ],
          x: 705,
          y: 105,
          width: 265,
          height: 122,
          tone: 'slate',
          studyDocSlug: '15-lazy-loading',
          fileLinks: [
            {
              label: '15-lazy-loading / welcome.component.html',
              repoPath:
                'code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/welcome/welcome.component.html',
            },
            {
              label: '16-deployment / app.config.server.ts',
              repoPath:
                'code-snapshots/16-deployment/04-resolver-to-signals/src/app/app.config.server.ts',
            },
          ],
        },
        {
          id: 'nestjs-backend',
          kicker: 'Backend BFF · DDD',
          label: 'Backend NestJS (DDD & Clean)',
          summary: '3 Bounded Context, Domain TS puro, Port/Adapter & GitHub live',
          details:
            'Il server NestJS che alimenta Angular Learning Hub separa Presentation, Application (Use Case + Port Symbol), Domain 100% puro e Infrastructure (GitHub API + FS confinato). Fai drill-down per esplorare i 3 Bounded Context.',
          takeaways: [
            '3 Bounded Context autonomi: Catalog, Study Docs e Source Access',
            'Domain 100% TypeScript puro senza import da @nestjs/*',
            'Port astratte collegate agli adapter nei moduli NestJS',
          ],
          x: 705,
          y: 315,
          width: 265,
          height: 132,
          tone: 'indigo',
          studyDocSlug: 'architettura-nestjs-ddd',
          fileLinks: [
            {
              label: 'Scheda: Architettura NestJS DDD',
              repoPath: 'docs/study/architettura-nestjs-ddd.md',
            },
          ],
          drillDownGraph: {
            id: 'nestjs-ddd-layers',
            title: 'Drill-down: Backend NestJS in DDD & Clean Architecture',
            subtitle:
              'Composition Root modulare con 3 Bounded Context, Dependency Rule verso il Domain puro e adapter sostituibili.',
            canvasWidth: 1060,
            canvasHeight: 480,
            nodes: [
              {
                id: 'nestjs-presentation',
                kicker: 'Presentation HTTP',
                label: 'REST Controllers',
                summary: '/api/catalog, /api/docs, /api/files',
                details:
                  'Controller sottili che delegano immediatamente agli Use Case e traducono i codici di errore di dominio (INVALID_SLUG, FORBIDDEN_PATH, NOT_FOUND) in risposte HTTP pulite.',
                takeaways: [
                  'Zero business logic o accesso diretto a fs/fetch nei controller',
                  'Contratti REST immutati e read-only per la SPA Angular',
                ],
                x: 20,
                y: 175,
                width: 205,
                height: 122,
                tone: 'crimson',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
              {
                id: 'bc-catalog',
                kicker: 'BC 1 · Application',
                label: 'Catalog Context',
                summary: 'GetCourseCatalogUseCase + CourseTreeGatewayPort',
                details:
                  'Orchestra la lettura dell’albero del repository tramite Port astratta e delega la selezione degli snapshot finali e la costruzione dell’albero file alle policy pure del dominio.',
                takeaways: [
                  'Cache TTL in memoria separata dal dominio puro',
                  'Testabile con fake gateway in memoria via node:test',
                ],
                x: 345,
                y: 25,
                width: 240,
                height: 118,
                tone: 'indigo',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
              {
                id: 'bc-study-docs',
                kicker: 'BC 2 · Application',
                label: 'Study Docs Context',
                summary: 'List & GetStudyDocUseCase + StudyDocRepositoryPort',
                details:
                  'Valida gli slug con Value Object di dominio, legge i file Markdown locali tramite Port e applica il parser puro di front-matter YAML, categoria e tempo di lettura.',
                takeaways: [
                  'Nessuna eccezione HTTP nel dominio o negli use case',
                  'Ordinamento deterministico tra Sezioni e Guide Trasversali',
                ],
                x: 345,
                y: 175,
                width: 240,
                height: 118,
                tone: 'indigo',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
              {
                id: 'bc-source-access',
                kicker: 'BC 3 · Application',
                label: 'Source Access Context',
                summary: 'ReadSourceFileUseCase + Local/Remote Reader Ports',
                details:
                  'Applica la policy condivisa SafeRepoPath e smista code-snapshots/ verso GitHub Raw e docs/study/ verso il lettore locale confinato.',
                takeaways: [
                  'Routing esplicito per radice consentita',
                  'Blocco immediato di traversal prima di invocare qualsiasi adapter',
                ],
                x: 345,
                y: 325,
                width: 240,
                height: 118,
                tone: 'indigo',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
              {
                id: 'nestjs-domain-kernel',
                kicker: 'Core Puro + Shared Kernel',
                label: 'Domain (100% TS Puro)',
                summary: 'SafeRepoPath, CatalogBuilder, StudyDocParser, RemoteUrlPolicy',
                details:
                  'Cuore del backend privo di qualsiasi import da @nestjs/* o I/O. Contiene tutte le invarianti di dominio, le policy di confinamento e la costruzione sicura degli URL GitHub.',
                takeaways: [
                  'Zero dipendenze da framework o librerie HTTP',
                  'Copertura unitaria completa in millisecondi con node:test',
                ],
                x: 705,
                y: 55,
                width: 330,
                height: 145,
                tone: 'emerald',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
              {
                id: 'nestjs-infra-adapters',
                kicker: 'Infrastructure Adapters',
                label: 'GitHub API & FS Confinato',
                summary: 'GitHubTreeGateway, GitHubRawReader, FsConfinedReader',
                details:
                  'Implementa le Port tramite provider NestJS con Symbol token: lettura remota su origini fisse (api.github.com / raw.githubusercontent.com) con cache TTL/LRU e lettura locale protetta da realpathSync.',
                takeaways: [
                  'Sostituibile senza toccare Domain né Use Case',
                  'Timeout di rete, limite 512 KB e protezione symlink',
                ],
                x: 705,
                y: 265,
                width: 330,
                height: 145,
                tone: 'slate',
                studyDocSlug: 'architettura-nestjs-ddd',
                fileLinks: [
                  {
                    label: 'Scheda: Architettura NestJS DDD',
                    repoPath: 'docs/study/architettura-nestjs-ddd.md',
                  },
                ],
              },
            ],
            edges: [
              { id: 'n1', from: 'nestjs-presentation', to: 'bc-catalog', label: 'GET /api/catalog' },
              { id: 'n2', from: 'nestjs-presentation', to: 'bc-study-docs', label: 'GET /api/docs' },
              { id: 'n3', from: 'nestjs-presentation', to: 'bc-source-access', label: 'GET /api/files' },
              { id: 'n4', from: 'bc-catalog', to: 'nestjs-domain-kernel', label: 'Policy pure' },
              { id: 'n5', from: 'bc-study-docs', to: 'nestjs-domain-kernel', label: 'Parser & Slug' },
              { id: 'n6', from: 'bc-source-access', to: 'nestjs-domain-kernel', label: 'SafeRepoPath' },
              {
                id: 'n7',
                from: 'bc-source-access',
                to: 'nestjs-infra-adapters',
                label: 'Symbol Ports',
                dashed: true,
              },
              {
                id: 'n8',
                from: 'nestjs-infra-adapters',
                to: 'nestjs-domain-kernel',
                label: 'Dependency Rule',
                dashed: true,
              },
            ],
          },
        },
      ],
      edges: [
        { id: 'c1', from: 'bootstrap', to: 'ui-layer', label: 'Renderizza albero' },
        { id: 'c2', from: 'bootstrap', to: 'state-di', label: 'Root Injector' },
        { id: 'c3', from: 'bootstrap', to: 'data-routing', label: 'Router & HTTP' },
        { id: 'c4', from: 'ui-layer', to: 'perf-deploy', label: '@defer chunks' },
        { id: 'c5', from: 'state-di', to: 'perf-deploy', label: 'Zoneless perf' },
        { id: 'c6', from: 'data-routing', to: 'perf-deploy', label: 'loadChildren / SSR' },
        { id: 'c7', from: 'data-routing', to: 'nestjs-backend', label: 'REST /api/*', dashed: true },
      ],
    },
  },
  {
    id: 'components-signals',
    shortTitle: 'Component Tree & Signals',
    category: 'UI & Reattività',
    root: {
      id: 'components-signals-root',
      title: 'Component Tree, Input/Output & Signals',
      subtitle:
        'Flusso dati unidirezionale dall’alto verso il basso, eventi verso l’alto e grafo reattivo dei Signals.',
      canvasWidth: 1020,
      canvasHeight: 520,
      nodes: [
        {
          id: 'parent-cmp',
          kicker: 'Smart Container',
          label: 'AppComponent (Host)',
          summary: 'Possiede lo stato principale e coordina i figli',
          details:
            'Il componente contenitore mantiene l’utente selezionato e orchestra i figli passando dati immutabili tramite property binding e reagendo agli output emessi.',
          takeaways: [
            'Unica fonte di verità per lo stato condiviso della vista',
            'Evita mutazioni dirette dai componenti figli',
          ],
          x: 375,
          y: 30,
          width: 265,
          height: 112,
          tone: 'crimson',
          studyDocSlug: '02-essentials',
          fileLinks: [
            {
              label: '02-essentials / app.component.ts',
              repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts',
            },
            {
              label: '02-essentials / app.component.html',
              repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.html',
            },
          ],
        },
        {
          id: 'child-user',
          kicker: 'Presentational Child',
          label: 'UserComponent',
          summary: 'input.required() in ingresso · output() in uscita',
          details:
            'Riceve l’oggetto utente e lo stato selected, deriva il percorso immagine senza side-effect ed emette l’id selezionato verso il padre.',
          takeaways: [
            'Componenti presentazionali facilmente riutilizzabili',
            'Contratto I/O tipizzato e verificato dal compilatore',
          ],
          x: 60,
          y: 215,
          width: 250,
          height: 118,
          tone: 'indigo',
          studyDocSlug: '02-essentials',
          fileLinks: [
            {
              label: '02-essentials / user.component.ts',
              repoPath:
                'code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts',
            },
          ],
        },
        {
          id: 'child-model',
          kicker: 'Custom 2-Way Binding',
          label: 'RectComponent (model)',
          summary: 'model.required() espone [(size)] bidirezionale',
          details:
            'Con la Signal API model(), Angular genera automaticamente sia l’input [size] sia l’output (sizeChange), rendendo immediato il binding bidirezionale su componenti custom.',
          takeaways: [
            'Sostituisce la coppia @Input() + @Output() ...Change',
            'Integra aggiornamento reattivo tramite size.set(...)',
          ],
          x: 380,
          y: 215,
          width: 255,
          height: 118,
          tone: 'amber',
          studyDocSlug: '06-cmp-deep-dive',
          fileLinks: [
            {
              label: '06-cmp-deep-dive / rect.component.ts',
              repoPath:
                'code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts',
            },
          ],
        },
        {
          id: 'signals-graph',
          kicker: 'Motore Reattivo',
          label: 'Signals: signal · computed · effect',
          summary: 'Tracciamento automatico delle dipendenze (Drill-down)',
          details:
            'I Signals formano un grafo aciclico: scrivere su un signal() notifica solo i computed() e i template che lo leggono davvero. Clicca "Esplora sottolivello" per vedere il flusso interno.',
          takeaways: [
            'computed() è lazy e memoizzato automaticamente',
            'effect() esegue side-effect (es. sync localStorage) con cleanup',
            'asReadonly() protegge lo stato da scritture esterne',
          ],
          x: 700,
          y: 215,
          width: 270,
          height: 118,
          tone: 'emerald',
          studyDocSlug: '10-change-detection',
          fileLinks: [
            {
              label: '10-change-detection / messages.service.ts',
              repoPath:
                'code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages.service.ts',
            },
          ],
          drillDownGraph: {
            id: 'signals-reactive-graph',
            title: 'Drill-down: Grafo Reattivo dei Signals',
            subtitle: 'Come si propaga una chiamata .set() o .update() fino al DOM.',
            canvasWidth: 940,
            canvasHeight: 360,
            nodes: [
              {
                id: 'sig-source',
                kicker: 'WritableSignal',
                label: 'signal(initialValue)',
                summary: '.set(v) / .update(fn)',
                details: 'Sorgente mutabile dello stato. Notifica i consumer solo se il valore cambia (Object.is).',
                takeaways: ['Aggiornamento immutabile consigliato su array/oggetti'],
                x: 40,
                y: 120,
                width: 220,
                height: 112,
                tone: 'crimson',
                fileLinks: [
                  {
                    label: '10-change-detection / counter.component.ts',
                    repoPath:
                      'code-snapshots/10-change-detection/08-zoneless/src/app/counter/counter.component.ts',
                  },
                ],
              },
              {
                id: 'sig-computed',
                kicker: 'Derived Signal',
                label: 'computed(() => ...)',
                summary: 'Puro, lazy e memoizzato',
                details: 'Traccia dinamicamente ogni signal letto dentro la funzione e ricalcola solo quando serve.',
                takeaways: ['Zero side-effect', 'Ideale per filtri, totali e stato derivato'],
                x: 350,
                y: 50,
                width: 230,
                height: 112,
                tone: 'indigo',
                fileLinks: [
                  {
                    label: '09-services / tasks-list.component.ts',
                    repoPath:
                      'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks-list/tasks-list.component.ts',
                  },
                ],
              },
              {
                id: 'sig-effect',
                kicker: 'Side Effect',
                label: 'effect((onCleanup) => ...)',
                summary: 'Sincronizzazione esterna & logging',
                details: 'Utile per storage, DOM imperativo o bridge verso API esterne. Non usarlo per derivare stato.',
                takeaways: ['Supporta onCleanup per cancellare timer o listener'],
                x: 350,
                y: 200,
                width: 230,
                height: 112,
                tone: 'amber',
                fileLinks: [
                  {
                    label: '07-directives / auth.directive.ts',
                    repoPath:
                      'code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.directive.ts',
                  },
                ],
              },
              {
                id: 'sig-dom',
                kicker: 'Fine-Grained View',
                label: 'Template Binding {{ sig() }}',
                summary: 'Aggiornamento mirato della vista',
                details: 'Marca solo la vista dipendente come dirty, funzionando perfettamente con OnPush e Zoneless.',
                takeaways: ['Nessun controllo inutile dei rami non interessati'],
                x: 675,
                y: 120,
                width: 230,
                height: 112,
                tone: 'emerald',
                fileLinks: [
                  {
                    label: '10-change-detection / messages-list.component.html',
                    repoPath:
                      'code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages-list/messages-list.component.html',
                  },
                ],
              },
            ],
            edges: [
              { id: 'sg1', from: 'sig-source', to: 'sig-computed', label: 'Dipendenza' },
              { id: 'sg2', from: 'sig-source', to: 'sig-effect', label: 'Notifica' },
              { id: 'sg3', from: 'sig-computed', to: 'sig-dom', label: 'Valore derivato' },
            ],
          },
        },
        {
          id: 'child-card',
          kicker: 'Content Projection',
          label: 'CardComponent (<ng-content />)',
          summary: 'Proiezione di template dal padre nello slot figlio',
          details:
            'Permette di incapsulare stile, bordi e accessibilità di un contenitore lasciando al chiamante il pieno controllo sul contenuto proiettato.',
          takeaways: [
            'Supporta selettori multi-slot (select=".header")',
            'Interrogabile dal figlio tramite contentChild()',
          ],
          x: 220,
          y: 385,
          width: 280,
          height: 105,
          tone: 'slate',
          studyDocSlug: '06-cmp-deep-dive',
          fileLinks: [
            {
              label: '02-essentials / card.component.ts',
              repoPath:
                'code-snapshots/02-essentials/36-localstorage/src/app/shared/card/card.component.ts',
            },
          ],
        },
      ],
      edges: [
        { id: 'cs1', from: 'parent-cmp', to: 'child-user', label: '[user] / (select)' },
        { id: 'cs2', from: 'parent-cmp', to: 'child-model', label: '[(size)]' },
        { id: 'cs3', from: 'parent-cmp', to: 'signals-graph', label: 'Stato reattivo' },
        { id: 'cs4', from: 'child-user', to: 'child-card', label: 'ng-content', dashed: true },
      ],
    },
  },
  {
    id: 'dependency-injection',
    shortTitle: 'Dependency Injection Gerarchica',
    category: 'Architettura & DI',
    root: {
      id: 'di-root',
      title: 'Dependency Injection Gerarchica & InjectionToken',
      subtitle:
        'Come Angular risolve inject(Token) risalendo da Element Injector fino a Environment e Root Injector.',
      canvasWidth: 1020,
      canvasHeight: 520,
      nodes: [
        {
          id: 'null-injector',
          kicker: 'Vertice Gerarchia',
          label: 'NullInjector',
          summary: 'Lancia NullInjectorError se il token non è registrato',
          details:
            'Se nessun injector nella catena fornisce il token richiesto (e non è usato { optional: true }), il NullInjector interrompe la ricerca sollevando un errore chiaro.',
          takeaways: ['Usa inject(Token, { optional: true }) per dipendenze facoltative'],
          x: 370,
          y: 20,
          width: 270,
          height: 98,
          tone: 'slate',
          studyDocSlug: '09-services-deep-dive',
          fileLinks: [
            {
              label: '09-services / main.ts',
              repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/main.ts',
            },
          ],
        },
        {
          id: 'root-injector',
          kicker: 'Singleton Globale',
          label: 'Root / Environment Injector',
          summary: 'providedIn: "root" · bootstrapApplication · Route providers',
          details:
            'Fornisce istanze singleton tree-shakable condivise in tutta l’app o confinate a un sotto-albero di rotte lazy-loaded.',
          takeaways: [
            'providedIn: "root" è lo standard per servizi applicativi',
            'Le rotte lazy creano Environment Injector dedicati',
          ],
          x: 335,
          y: 165,
          width: 340,
          height: 112,
          tone: 'crimson',
          studyDocSlug: '09-services-deep-dive',
          fileLinks: [
            {
              label: '09-services / logging.service.ts',
              repoPath:
                'code-snapshots/09-services-deep-dive/06-finished/src/app/logging.service.ts',
            },
            {
              label: '09-services / tasks.service.ts',
              repoPath:
                'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks.service.ts',
            },
          ],
        },
        {
          id: 'element-injector',
          kicker: 'Scope Componente',
          label: 'Element Injector (providers: [...])',
          summary: 'Istanza isolata per singolo componente e relativi figli',
          details:
            'Dichiarando providers: [...] nel decoratore @Component, ogni istanza del componente ottiene il proprio servizio/valore isolato. Supporta drill-down sui modificatori di risoluzione.',
          takeaways: [
            'Ideale per stato locale di widget complessi o configurazioni di ramo',
            'Distrutto automaticamente quando il componente esce dal DOM',
          ],
          x: 110,
          y: 345,
          width: 330,
          height: 122,
          tone: 'indigo',
          studyDocSlug: '09-services-deep-dive',
          fileLinks: [
            {
              label: '09-services / tasks-list.component.ts',
              repoPath:
                'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks-list/tasks-list.component.ts',
            },
          ],
          drillDownGraph: {
            id: 'di-modifiers',
            title: 'Drill-down: Modificatori di Risoluzione in inject()',
            subtitle: 'Controllo esplicito del percorso di ricerca lungo la catena degli Injector.',
            canvasWidth: 920,
            canvasHeight: 340,
            nodes: [
              {
                id: 'mod-self',
                kicker: '{ self: true }',
                label: 'Solo Element Injector corrente',
                summary: 'Non risale mai ai genitori',
                details: 'Garantisce che la dipendenza provenga esclusivamente dal componente/elemento corrente.',
                takeaways: ['Utile per direttive che collaborano sullo stesso host'],
                x: 40,
                y: 110,
                width: 200,
                height: 115,
                tone: 'crimson',
                fileLinks: [],
              },
              {
                id: 'mod-skipself',
                kicker: '{ skipSelf: true }',
                label: 'Salta sé stesso',
                summary: 'Parte dall’injector genitore',
                details: 'Permette a un componente di estendere o delegare a un provider superiore evitando auto-iniezione.',
                takeaways: ['Spesso combinato con optional: true'],
                x: 265,
                y: 110,
                width: 200,
                height: 115,
                tone: 'indigo',
                fileLinks: [],
              },
              {
                id: 'mod-host',
                kicker: '{ host: true }',
                label: 'Fino al componente Host',
                summary: 'Si ferma al confine del template host',
                details: 'Limita la ricerca all’interno della vista corrente senza uscire verso l’albero superiore.',
                takeaways: ['Sicuro per librerie di componenti riutilizzabili'],
                x: 490,
                y: 110,
                width: 200,
                height: 115,
                tone: 'emerald',
                fileLinks: [],
              },
              {
                id: 'mod-optional',
                kicker: '{ optional: true }',
                label: 'Fallback null sicuro',
                summary: 'Evita NullInjectorError',
                details: 'Se il token non esiste nella catena, restituisce null invece di interrompere il bootstrap.',
                takeaways: ['Perfetto per feature flag o plugin opzionali'],
                x: 715,
                y: 110,
                width: 185,
                height: 115,
                tone: 'amber',
                fileLinks: [],
              },
            ],
            edges: [
              { id: 'dm1', from: 'mod-self', to: 'mod-skipself', dashed: true },
              { id: 'dm2', from: 'mod-skipself', to: 'mod-host', dashed: true },
              { id: 'dm3', from: 'mod-host', to: 'mod-optional', dashed: true },
            ],
          },
        },
        {
          id: 'injection-token',
          kicker: 'Port & Valori Non-Classe',
          label: 'InjectionToken<T> & useValue / useClass',
          summary: 'Iniezione di interfacce astratte e configurazioni tipizzate',
          details:
            'Poiché le interfacce TypeScript vengono rimosse a runtime, InjectionToken<T> fornisce un identificatore univoco per iniettare Port Clean Architecture, costanti o configurazioni.',
          takeaways: [
            'Spina dorsale del pattern Port & Adapter in Angular',
            'Supporta useValue, useClass, useFactory e multi: true',
          ],
          x: 565,
          y: 345,
          width: 345,
          height: 122,
          tone: 'emerald',
          studyDocSlug: '09-services-deep-dive',
          fileLinks: [
            {
              label: '09-services / task.model.ts (TASK_STATUS_OPTIONS)',
              repoPath:
                'code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts',
            },
            {
              label: '09-services / main.ts (TasksServiceToken)',
              repoPath: 'code-snapshots/09-services-deep-dive/06-finished/src/main.ts',
            },
          ],
        },
      ],
      edges: [
        { id: 'di1', from: 'element-injector', to: 'root-injector', label: 'Risale se non trovato' },
        { id: 'di2', from: 'root-injector', to: 'null-injector', label: 'Fallback finale' },
        { id: 'di3', from: 'injection-token', to: 'root-injector', label: 'Registrato via provide', dashed: true },
        { id: 'di4', from: 'injection-token', to: 'element-injector', label: 'Override locale', dashed: true },
      ],
    },
  },
  {
    id: 'change-detection',
    shortTitle: 'Change Detection & Lifecycle',
    category: 'Performance & Runtime',
    root: {
      id: 'cd-root',
      title: 'Change Detection (Default vs OnPush vs Zoneless) & Lifecycle',
      subtitle:
        'Evoluzione del motore di aggiornamento Angular: da Zone.js alla reattività granulare con Signals.',
      canvasWidth: 1020,
      canvasHeight: 520,
      nodes: [
        {
          id: 'cd-default',
          kicker: 'Strategia Classica',
          label: 'Default + Zone.js',
          summary: 'Controllo top-down dell’intero albero a ogni evento',
          details:
            'Zone.js applica monkey-patching a eventi DOM, setTimeout e Promise. A ogni callback, Angular controlla tutti i componenti dall’alto verso il basso — soggetto a zone pollution.',
          takeaways: [
            'Facile inizialmente, ma costoso su UI complesse',
            'Usare NgZone.runOutsideAngular() per timer non-UI',
          ],
          x: 45,
          y: 70,
          width: 270,
          height: 122,
          tone: 'amber',
          studyDocSlug: '10-change-detection',
          fileLinks: [
            {
              label: '10-change-detection / 02-zone-pollution',
              repoPath:
                'code-snapshots/10-change-detection/02-zone-pollution/src/app/counter/counter.component.ts',
            },
          ],
        },
        {
          id: 'cd-onpush',
          kicker: 'Best Practice',
          label: 'ChangeDetectionStrategy.OnPush',
          summary: 'Salta i sotto-alberi non toccati',
          details:
            'Il componente viene rivalutato solo al cambio di riferimento di un input, evento interno, emissione di async pipe o aggiornamento di un Signal letto nel template.',
          takeaways: [
            'Riduce drasticamente il lavoro per frame',
            'Richiede aggiornamenti immutabili dei dati',
          ],
          x: 375,
          y: 70,
          width: 275,
          height: 122,
          tone: 'indigo',
          studyDocSlug: '10-change-detection',
          fileLinks: [
            {
              label: '10-change-detection / counter.component.ts',
              repoPath:
                'code-snapshots/10-change-detection/08-zoneless/src/app/counter/counter.component.ts',
            },
          ],
        },
        {
          id: 'cd-zoneless',
          kicker: 'Architettura Moderna',
          label: 'Angular Zoneless + Signals',
          summary: 'provideExperimentalZonelessChangeDetection()',
          details:
            'Elimina del tutto zone.js dal bundle: sono i Signals letti nei template, gli eventi e l’async pipe a pianificare aggiornamenti mirati e prevedibili.',
          takeaways: [
            'Bundle più leggero e stack trace più puliti',
            'Zero zone pollution da librerie di terze parti',
          ],
          x: 710,
          y: 70,
          width: 270,
          height: 122,
          tone: 'crimson',
          studyDocSlug: '10-change-detection',
          fileLinks: [
            {
              label: '10-change-detection / main.ts (Zoneless)',
              repoPath: 'code-snapshots/10-change-detection/08-zoneless/src/main.ts',
            },
            {
              label: '10-change-detection / messages-list.component.ts',
              repoPath:
                'code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages-list/messages-list.component.ts',
            },
          ],
        },
        {
          id: 'cd-lifecycle',
          kicker: 'Ciclo di Vita Componente',
          label: 'Lifecycle Hooks & DestroyRef',
          summary: 'ngOnInit · ngOnChanges · afterRender · onDestroy (Drill-down)',
          details:
            'Ogni componente attraversa fasi precise dalla creazione al rendering DOM fino alla rimozione. Clicca per aprire la sequenza dettagliata degli hook.',
          takeaways: [
            'afterNextRender() sostituisce molti hack con setTimeout sul DOM',
            'DestroyRef.onDestroy() abilita cleanup riutilizzabile in helper e servizi',
          ],
          x: 295,
          y: 315,
          width: 430,
          height: 128,
          tone: 'emerald',
          studyDocSlug: '06-cmp-deep-dive',
          fileLinks: [
            {
              label: '06-cmp-deep-dive / lifecycle.component.ts',
              repoPath:
                'code-snapshots/06-cmp-deep-dive/lifecycle-deep-dive/src/app/lifecycle/lifecycle.component.ts',
            },
          ],
          drillDownGraph: {
            id: 'lifecycle-sequence',
            title: 'Drill-down: Sequenza Lifecycle di un Componente',
            subtitle: 'Ordine di esecuzione degli hook dalla creazione alla distruzione.',
            canvasWidth: 980,
            canvasHeight: 330,
            nodes: [
              {
                id: 'lc-ctor',
                kicker: 'Fase 1',
                label: 'constructor & inject()',
                summary: 'Istanziazione classe & DI',
                details: 'Solo iniezione dipendenze e inizializzazione di signals/effect. Nessun accesso pesante al DOM.',
                takeaways: ['Evitare richieste HTTP nel constructor'],
                x: 25,
                y: 105,
                width: 205,
                height: 112,
                tone: 'slate',
                fileLinks: [
                  {
                    label: 'lifecycle.component.ts',
                    repoPath:
                      'code-snapshots/06-cmp-deep-dive/lifecycle-deep-dive/src/app/lifecycle/lifecycle.component.ts',
                  },
                ],
              },
              {
                id: 'lc-init',
                kicker: 'Fase 2',
                label: 'ngOnChanges → ngOnInit',
                summary: 'Input pronti e avvio logica',
                details: 'Gli input iniziali sono valorizzati; punto ideale per avviare caricamenti o sottoscrizioni.',
                takeaways: ['ngOnInit gira una sola volta'],
                x: 265,
                y: 105,
                width: 215,
                height: 112,
                tone: 'indigo',
                fileLinks: [],
              },
              {
                id: 'lc-render',
                kicker: 'Fase 3',
                label: 'afterNextRender / afterRender',
                summary: 'DOM sincronizzato nel browser',
                details: 'Eseguiti solo nel browser (SSR-safe) dopo che Angular ha aggiornato il DOM.',
                takeaways: ['Ideale per misurazioni DOM o canvas/SVG'],
                x: 515,
                y: 105,
                width: 220,
                height: 112,
                tone: 'emerald',
                fileLinks: [],
              },
              {
                id: 'lc-destroy',
                kicker: 'Fase 4',
                label: 'ngOnDestroy / DestroyRef',
                summary: 'Pulizia risorse & unsubscribe',
                details: 'Rilascia sottoscrizioni RxJS, listener globali e timer evitando memory leak.',
                takeaways: ['Preferire DestroyRef per composizione pulita'],
                x: 770,
                y: 105,
                width: 190,
                height: 112,
                tone: 'crimson',
                fileLinks: [],
              },
            ],
            edges: [
              { id: 'l1', from: 'lc-ctor', to: 'lc-init' },
              { id: 'l2', from: 'lc-init', to: 'lc-render' },
              { id: 'l3', from: 'lc-render', to: 'lc-destroy' },
            ],
          },
        },
      ],
      edges: [
        { id: 'cd1', from: 'cd-default', to: 'cd-onpush', label: 'Ottimizza rami' },
        { id: 'cd2', from: 'cd-onpush', to: 'cd-zoneless', label: 'Rimuove Zone.js' },
        { id: 'cd3', from: 'cd-onpush', to: 'cd-lifecycle', label: 'Trigger render', dashed: true },
        { id: 'cd4', from: 'cd-zoneless', to: 'cd-lifecycle', label: 'Signal scheduling', dashed: true },
      ],
    },
  },
  {
    id: 'async-http-routing-forms',
    shortTitle: 'RxJS, HTTP, Routing & Forms',
    category: 'Flussi Asincroni',
    root: {
      id: 'async-root',
      title: 'Flussi Asincroni: RxJS, HttpClient, Router & Reactive Forms',
      subtitle:
        'Come convivono stream RxJS, interceptor HTTP, navigazione protetta da guards e form reattivi tipizzati.',
      canvasWidth: 1020,
      canvasHeight: 520,
      nodes: [
        {
          id: 'rxjs-interop',
          kicker: 'Stream ↔ Stato',
          label: 'RxJS & Signals Interop',
          summary: 'Observable + pipe() ↔ toSignal() / toObservable()',
          details:
            'Usa RxJS per gestire asincronia e operatori temporali (map, catchError, switchMap) e converti il flusso in Signal al confine del componente per un rendering OnPush senza boilerplate.',
          takeaways: [
            'toSignal() gestisce automaticamente l’unsubscribe',
            'DestroyRef protegge eventuali subscribe manuali',
          ],
          x: 45,
          y: 65,
          width: 280,
          height: 122,
          tone: 'indigo',
          studyDocSlug: '11-rxjs',
          fileLinks: [
            {
              label: '11-rxjs / app.component.ts',
              repoPath: 'code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.ts',
            },
          ],
        },
        {
          id: 'http-interceptors',
          kicker: 'Rete & Middleware',
          label: 'HttpClient + HttpInterceptorFn',
          summary: 'provideHttpClient(withInterceptors([...]))',
          details:
            'Ogni richiesta REST attraversa una pipeline di interceptor funzionali (logging, auth, timing, gestione errori) prima di raggiungere il server e tornare allo store.',
          takeaways: [
            'Optimistic UI con rollback sicuro in catchError',
            'Osservabile dal vivo nell’HTTP Inspector in basso',
          ],
          x: 380,
          y: 65,
          width: 280,
          height: 122,
          tone: 'crimson',
          studyDocSlug: '12-http',
          fileLinks: [
            {
              label: '12-http / main.ts (Interceptor)',
              repoPath: 'code-snapshots/12-http/12-interceptors/src/main.ts',
            },
            {
              label: '12-http / places.service.ts',
              repoPath: 'code-snapshots/12-http/12-interceptors/src/app/places/places.service.ts',
            },
          ],
        },
        {
          id: 'router-guards',
          kicker: 'Navigazione SPA',
          label: 'Router, Resolvers & Guards',
          summary: 'canMatch · canDeactivate · withComponentInputBinding()',
          details:
            'Il Router verifica le guardie prima di attivare o lasciare una vista, pre-carica dati/titoli con i resolvers e carica chunk on-demand con loadComponent / loadChildren.',
          takeaways: [
            'Parametri URL mappati direttamente agli input() del componente',
            'canDeactivate protegge form modificati non salvati',
          ],
          x: 710,
          y: 65,
          width: 270,
          height: 122,
          tone: 'emerald',
          studyDocSlug: '14-routing',
          fileLinks: [
            {
              label: '14-routing / app.routes.ts',
              repoPath: 'code-snapshots/14-routing/17-fixes/src/app/app.routes.ts',
            },
            {
              label: '14-routing / users.routes.ts',
              repoPath: 'code-snapshots/14-routing/17-fixes/src/app/users/users.routes.ts',
            },
          ],
        },
        {
          id: 'reactive-forms',
          kicker: 'Input Utente Tipizzato',
          label: 'Reactive Forms & Validatori',
          summary: 'FormGroup · FormArray · Validatori Custom & Async',
          details:
            'Modello esplicito in TypeScript con stato reattivo (valueChanges, statusChanges), validazione sincrona, asincrona e cross-field (es. confronto password).',
          takeaways: [
            'Controllo completo senza sporcare il template',
            'Integra facilmente canDeactivate su form.dirty',
          ],
          x: 240,
          y: 310,
          width: 310,
          height: 125,
          tone: 'amber',
          studyDocSlug: '13-forms',
          fileLinks: [
            {
              label: '13-forms / signup.component.ts',
              repoPath:
                'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts',
            },
            {
              label: '13-forms / login.component.ts',
              repoPath:
                'code-snapshots/13-forms/16-multi-input-validator/src/app/auth/login/login.component.ts',
            },
          ],
        },
        {
          id: 'signal-store',
          kicker: 'Destinazione UI',
          label: 'Facade Signal Store',
          summary: 'Espone dati puliti alla Presentation OnPush',
          details:
            'Converte le risposte HTTP, i parametri di rotta e gli invii dei form in Signals coerenti di lettura, mantenendo i componenti sottili e testabili.',
          takeaways: [
            'Stati loading / error / data sempre sincronizzati',
            'Separazione netta tra infrastruttura e presentazione',
          ],
          x: 625,
          y: 310,
          width: 280,
          height: 125,
          tone: 'slate',
          studyDocSlug: 'checklist-pattern',
          fileLinks: [
            {
              label: '12-http / error.service.ts',
              repoPath: 'code-snapshots/12-http/12-interceptors/src/app/shared/error.service.ts',
            },
          ],
        },
      ],
      edges: [
        { id: 'a1', from: 'rxjs-interop', to: 'http-interceptors', label: 'Observable HTTP' },
        { id: 'a2', from: 'http-interceptors', to: 'signal-store', label: 'Aggiorna Signals' },
        { id: 'a3', from: 'router-guards', to: 'signal-store', label: 'Route Inputs / Resolvers' },
        { id: 'a4', from: 'reactive-forms', to: 'http-interceptors', label: 'Submit validato' },
        { id: 'a5', from: 'reactive-forms', to: 'router-guards', label: 'canDeactivate', dashed: true },
      ],
    },
  },
];
