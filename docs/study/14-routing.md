---
title: "14. Routing, Route Params, Resolvers & Guards"
subtitle: "RouterOutlet, withComponentInputBinding, rotte annidate, query params, resolvers e guards"
category: "Sezioni del Corso"
order: 14
section: "14-routing"
---

# 14. Routing, Route Params, Resolvers & Guards

Il **Router Angular** gestisce navigazione SPA multi-vista, sincronizzazione con l’URL, pre-caricamento dati prima dell’attivazione della rotta e controllo di accesso/uscita.

## Concetti Chiave

- **Configurazione & Binding Input**: `provideRouter(routes, withComponentInputBinding(), withRouterConfig({ paramsInheritanceStrategy: 'always' }))` trasforma i parametri di rotta (`:userId`) e i dati statici/risolti direttamente in `input()` del componente.
- **Rotte Annidate & Query Params**: `children: [...]` con `<router-outlet />` locale e ordinamento/filtri guidati da `[queryParams]="{ order: ... }"`.
- **Functional Resolvers**: funzioni `ResolveFn<T>` per caricare dati (`resolveUserName`, `resolveUserTasks`) e aggiornare dinamicamente il `<title>` della pagina (`resolveTitle`).
- **Functional Guards**: `canMatch` per proteggere l’accesso a una rotta e `canDeactivate` (es. `canLeaveEditPage`) per evitare perdita accidentale di dati non salvati nei form.

## File Reali nello Snapshot Finale Standalone (`17-fixes`)

- [app.routes.ts](code-snapshots/14-routing/17-fixes/src/app/app.routes.ts) — definizione rotte root, `canMatch` guard, redirect e wildcard `**`
- [users.routes.ts](code-snapshots/14-routing/17-fixes/src/app/users/users.routes.ts) — rotte figlie dedicate agli utenti con resolvers e `canDeactivate`
- [user-tasks.component.ts](code-snapshots/14-routing/17-fixes/src/app/users/user-tasks/user-tasks.component.ts) — resolver di dati e titolo dinamico associati agli `input()`
- [new-task.component.ts](code-snapshots/14-routing/17-fixes/src/app/tasks/new-task/new-task.component.ts) — implementazione della guardia `canLeaveEditPage`

## Approfondimenti Collegati

- Scopri come caricare queste rotte on-demand in [15. Code Splitting, Lazy Loading & @defer](./15-lazy-loading.md)
- Esplora il diagramma **Flussi Asincroni, HTTP, Routing & Forms**
