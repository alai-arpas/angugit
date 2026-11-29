---
title: "16. Deployment, SSR, Hydration & Resolver Signals"
subtitle: "Build di produzione, Server-Side Rendering, prerendering statico e app.config.server.ts"
category: "Sezioni del Corso"
order: 16
section: "16-deployment"
---

# 16. Deployment, SSR, Hydration & Resolver Signals

Portare un’applicazione Angular in produzione richiede scelte consapevoli tra **SPA pura**, **Static Site Generation (SSG / Prerendering)** e **Server-Side Rendering (SSR)** con hydration.

## Concetti Chiave

- **Build di Produzione (`ng build`)**: attiva ottimizzazione, tree-shaking, minificazione, hashing dei file per cache-busting e verifica dei **budgets** definiti in `angular.json`.
- **SPA Fallback sul Server**: in una SPA servita da Node/NestJS o Nginx, ogni rotta applicativa non-API deve restituire `index.html` affinché il Router Angular prenda il controllo lato client.
- **SSR & Hydration**: `main.server.ts` e `app.config.server.ts` (`provideServerRendering()`) permettono di rendere il primo HTML lato server migliorando SEO e First Contentful Paint, per poi idratare gli eventi nel browser senza ridisegnare il DOM.
- **Resolver reattivi con Signals**: integrazione pulita dei dati risolti prima del rendering sia su server sia su client.

## File Reali nello Snapshot Finale (`04-resolver-to-signals`)

- [app.config.ts](code-snapshots/16-deployment/04-resolver-to-signals/src/app/app.config.ts) — configurazione condivisa browser (`provideRouter`, hydration)
- [app.config.server.ts](code-snapshots/16-deployment/04-resolver-to-signals/src/app/app.config.server.ts) — merge con `provideServerRendering()` per SSR
- [main.server.ts](code-snapshots/16-deployment/04-resolver-to-signals/src/main.server.ts) — entrypoint di bootstrap server-side
- [tasks.component.ts](code-snapshots/16-deployment/04-resolver-to-signals/src/app/tasks/tasks.component.ts) — consumo dati del resolver tramite Signals

## Approfondimenti Collegati

- Consulta [Risorse & Documentazione Tecnica Ufficiale](./risorse-ufficiali.md) per le guide ufficiali SSR e Security
- Verifica le tue competenze con [Percorso Pratico (Livelli 1 → 4)](./percorso-pratico.md)
