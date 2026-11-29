---
title: "04. Pratica Guidata — Investment Calculator"
subtitle: "Progettazione componenti, modelli TypeScript, servizi con Signals e pipe valuta"
category: "Sezioni del Corso"
order: 4
section: "04-essentials-practice"
---

# 04. Pratica Guidata — Investment Calculator

Un progetto completo costruito da zero per consolidare i fondamenti: l’utente inserisce capitale iniziale, contributo annuo, rendimento atteso e durata, ottenendo una tabella di proiezione annuale.

## Concetti Chiave

- **Scomposizione UI**: separazione netta tra `HeaderComponent`, `UserInputComponent` (raccolta input) e `InvestmentResultsComponent` (tabella risultati).
- **Contratti Tipizzati**: definizione di interfacce dedicate per l’input utente e per ogni riga annuale del piano di investimento.
- **Logica nel Servizio**: calcolo isolato in un servizio dedicato, esposto ai componenti tramite Signals o getter reattivi senza sporcare i componenti UI.
- **Formattazione Valuta**: uso della `CurrencyPipe` integrata nel template per importi leggibili e coerenti.

## File Reali nello Snapshot Finale (`15-migrating-to-modules`)

- [app.component.ts](code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/app.component.ts) — contenitore dell’app
- [app.module.ts](code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/app.module.ts) — organizzazione modulare finale
- [header.component.ts](code-snapshots/04-essentials-practice/15-migrating-to-modules/src/app/header/header.component.ts) — testata dell’applicazione

## Approfondimenti Collegati

- Metti in pratica i concetti nel [Percorso Pratico (Livelli 1 → 4)](./percorso-pratico.md)
- Prosegui con [05. Debugging di Applicazioni Angular](./05-debugging.md)
