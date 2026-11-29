---
title: "11. RxJS & Observables — Flussi Reattivi"
subtitle: "Observable custom, operatori pipeable, DestroyRef e ponte Signals ↔ RxJS"
category: "Sezioni del Corso"
order: 11
section: "11-rxjs"
---

# 11. RxJS & Observables — Flussi Reattivi

RxJS modella **flussi di eventi nel tempo** (richieste HTTP, stream WebSocket, debouncing di ricerche, parametri di rotta), affiancando i Signals che invece rappresentano **stato sincrono** con un valore sempre presente.

## Concetti Chiave

- **Observable & Observer**: `new Observable((subscriber) => { ... })` emette valori (`next`), errori (`error`) o completamento (`complete`) solo quando esiste una sottoscrizione attiva (`subscribe`).
- **Operatori Pipeable**: `pipe(map(...), filter(...), tap(...))` trasforma lo stream in modo dichiarativo e componibile.
- **Gestione Memory Leak**: ogni sottoscrizione manuale va chiusa alla distruzione del componente con `DestroyRef.onDestroy(() => sub.unsubscribe())` (o `takeUntilDestroyed()`).
- **Interoperabilità con Signals (`@angular/core/rxjs-interop`)**:
  - `toObservable(mySignal)` converte un Signal in uno stream RxJS;
  - `toSignal(myObs$, { initialValue })` sottoscrive automaticamente un Observable e ne gestisce il cleanup.

## File Reali nello Snapshot Finale (`06-deep-dive`)

- [app.component.ts](code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.ts) — Observable custom, `toObservable()`, `toSignal()` e `DestroyRef`
- [app.component.html](code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.html) — consumo del Signal derivato nel template

## Approfondimenti Collegati

- Confronta casi d’uso in [Checklist & Confronto Pattern](./checklist-pattern.md)
- Prosegui con [12. HTTP Requests, Gestione Errori & Interceptors](./12-http.md)
