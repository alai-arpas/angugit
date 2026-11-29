---
title: "15. Code Splitting, Lazy Loading & @defer"
subtitle: "loadComponent, loadChildren, blocchi @defer, @placeholder, @loading e trigger dichiarativi"
category: "Sezioni del Corso"
order: 15
section: "15-lazy-loading"
---

# 15. Code Splitting, Lazy Loading & @defer

Ridurre il JavaScript scaricato al primo avvio migliora drasticamente Time-to-Interactive (TTI) e Core Web Vitals. Angular offre due leve complementari: lazy loading a livello di rotta e **Deferrable Views** nel template.

## Concetti Chiave

- **Route-Based Lazy Loading**:
  - `loadComponent: () => import('...').then(m => m.MyComponent)` per un singolo componente standalone;
  - `loadChildren: () => import('...').then(m => m.routes)` per un intero sotto-albero di rotte (con provider isolati nel suo Environment Injector).
- **Deferrable Views (`@defer`)**:
  - Ritarda download e istanziazione di componenti pesanti direttamente nel template;
  - Supporta trigger dichiarativi come `on viewport`, `on interaction`, `on idle`, `on hover` e `prefetch on idle`;
  - Offre blocchi integrati `@placeholder`, `@loading (minimum 300ms)` e `@error`.

## File Reali nello Snapshot Finale (`06-deferrable-views-finished`)

- [welcome.component.html](code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/welcome/welcome.component.html) — utilizzo di `@defer`, trigger `on interaction`/`on viewport` e `@placeholder`
- [offer-preview.component.ts](code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/offer-preview/offer-preview.component.ts) — componente standalone caricato in modo differito
- [app.component.ts](code-snapshots/15-lazy-loading/06-deferrable-views-finished/src/app/app.component.ts) — componente radice dell’app demo

## Approfondimenti Collegati

- Completa il percorso con [16. Deployment, SSR, Hydration & Resolver Signals](./16-deployment.md)
- Metti in pratica l’ottimizzazione nel [Percorso Pratico (Livelli 1 → 4)](./percorso-pratico.md)
