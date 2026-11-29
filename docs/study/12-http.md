---
title: "12. HTTP Requests, Gestione Errori & Interceptors"
subtitle: "provideHttpClient, stati di loading, optimistic updates, error handling globale e HttpInterceptorFn"
category: "Sezioni del Corso"
order: 12
section: "12-http"
---

# 12. HTTP Requests, Gestione Errori & Interceptors

`HttpClient` è il client HTTP tipizzato di Angular basato su RxJS, integrabile globalmente con interceptor funzionali per logging, auth header, telemetria e gestione centralizzata degli errori.

## Concetti Chiave

- **Registrazione Moderna**: `provideHttpClient(withInterceptors([loggingInterceptor]))` in `bootstrapApplication` o `app.config.ts`.
- **Stato di Caricamento & Errori**: `isFetching = signal(false)` e `error = signal('')` aggiornati in `next`, `error` e `complete` per mantenere la UI sempre responsiva.
- **Optimistic Updates con Rollback**: aggiorna subito il Signal locale, invia la `PUT`/`DELETE` al backend e in caso di errore ripristina lo stato precedente notificando l’utente tramite `ErrorService`.
- **Functional Interceptors (`HttpInterceptorFn`)**: intercettano tutte le richieste in uscita e gli eventi di risposta (`HttpEventType.Response`) — esattamente come l’HTTP Inspector integrato in questa stessa app.

## File Reali nello Snapshot Finale (`12-interceptors`)

- [main.ts](code-snapshots/12-http/12-interceptors/src/main.ts) — definizione di `loggingInterceptor` e `provideHttpClient(withInterceptors(...))`
- [places.service.ts](code-snapshots/12-http/12-interceptors/src/app/places/places.service.ts) — fetch tipizzato, `catchError`, optimistic update e rollback
- [available-places.component.ts](code-snapshots/12-http/12-interceptors/src/app/places/available-places/available-places.component.ts) — gestione stato di loading/errore con `DestroyRef`
- [error.service.ts](code-snapshots/12-http/12-interceptors/src/app/shared/error.service.ts) — servizio centralizzato per notifiche di errore

## Approfondimenti Collegati

- Apri l’**HTTP Inspector** nella barra in alto per osservare un `HttpInterceptorFn` reale in azione
- Prosegui con [13. Template-Driven & Reactive Forms](./13-forms.md)
