---
title: "Percorso Pratico — Esercizi Progressivi (Livelli 1 → 4)"
subtitle: "Laboratorio guidato in 4 livelli basato sugli snapshot reali del repository"
category: "Guide Trasversali"
order: 201
---

# Percorso Pratico — Esercizi Progressivi (Livelli 1 → 4)

Questo percorso trasforma la lettura passiva degli snapshot in pratica attiva. Ogni livello indica **quali file reali studiare**, **quale modifica progettare** e **quale criterio di verifica** usare per confermare la padronanza.

---

## Livello 1 — Fondamenti Standalone, Signals & Flusso Dati

**Sezioni di riferimento**: [02. Angular Essentials](./02-essentials.md), [04. Pratica Guidata](./04-essentials-practice.md)

1. **Analisi guidata**: apri [user.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts) e [tasks.service.ts](code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts).
2. **Sfida pratica**:
   - Converti eventuali `@Input()` / `@Output()` classici in `input.required<T>()` e `output<T>()`.
   - Aggiungi un contatore reattivo `completedCount = computed(...)` sui task dell’utente selezionato.
   - Introduci un filtro testuale sui task usando un `signal('')` senza mutare l’array originale.
3. **Criterio di successo**: zero chiamate di logica pesante nel template, aggiornamento istantaneo al digitare, persistenza preservata in `localStorage`.

---

## Livello 2 — Componenti Riusabili, Direttive, Pipe & DI Gerarchica

**Sezioni di riferimento**: [06. Components Deep Dive](./06-cmp-deep-dive.md), [07. Directives](./07-directives-deep-dive.md), [08. Pipes](./08-pipes-deep-dive.md), [09. Services & DI](./09-services-deep-dive.md)

1. **Analisi guidata**: confronta [rect.component.ts](code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts), [safe-link.directive.ts](code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/safe-link.directive.ts) e [task.model.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts).
2. **Sfida pratica**:
   - Crea un `InjectionToken<AppConfig>` per iniettare impostazioni di configurazione senza hardcoding.
   - Componi una direttiva `LogDirective` su un tuo componente tramite `hostDirectives`.
   - Sostituisci una pipe impura con un `computed()` sul Signal dei dati per confrontarne il numero di esecuzioni.
3. **Criterio di successo**: nessuna dipendenza circolare, scope dell’Element Injector verificabile in Angular DevTools.

---

## Livello 3 — Change Detection OnPush, Zoneless, RxJS & HTTP

**Sezioni di riferimento**: [10. Change Detection](./10-change-detection.md), [11. RxJS](./11-rxjs.md), [12. HTTP](./12-http.md)

1. **Analisi guidata**: ispeziona [main.ts](code-snapshots/10-change-detection/08-zoneless/src/main.ts), [app.component.ts](code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.ts) e [places.service.ts](code-snapshots/12-http/12-interceptors/src/app/places/places.service.ts).
2. **Sfida pratica**:
   - Abilita `ChangeDetectionStrategy.OnPush` su tutti i componenti e rimuovi dipendenze da mutazioni dirette.
   - Scrivi un `HttpInterceptorFn` che misura la durata di ogni richiesta (`performance.now()`) e salva i log in uno store basato su Signals.
   - Implementa un optimistic update con rollback pulito dentro `catchError`.
3. **Criterio di successo**: l’app funziona senza `zone.js`, zero memory leak alle sottoscrizioni e ripristino coerente in caso di errore HTTP `500`.

---

## Livello 4 — Reactive Forms, Routing Avanzato, `@defer` & Clean Architecture

**Sezioni di riferimento**: [13. Forms](./13-forms.md), [14. Routing](./14-routing.md), [15. Lazy Loading](./15-lazy-loading.md), [16. Deployment](./16-deployment.md)

1. **Analisi guidata**: studia [signup.component.ts](code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts), [app.routes.ts](code-snapshots/14-routing/17-fixes/src/app/app.routes.ts) e [welcome.component.html](code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/welcome/welcome.component.html).
2. **Sfida pratica**:
   - Separa le regole di validazione/business in un layer `domain/` 100% TypeScript puro (zero import `@angular/*`) coperto da test `node:test`.
   - Proteggi il form di modifica con una guardia `canDeactivate` quando `form.dirty === true`.
   - Applica `loadComponent` sulle rotte secondarie e `@defer (on viewport)` su una sezione pesante con `@placeholder`.
3. **Criterio di successo**: bundle iniziale snello, test di dominio eseguiti in millisecondi, navigazione fluida e protetta.
