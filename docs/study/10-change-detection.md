---
title: "10. Change Detection — OnPush, Signals & Zoneless"
subtitle: "Zone.js, zone pollution, ChangeDetectionStrategy.OnPush, AsyncPipe e modalità Zoneless"
category: "Sezioni del Corso"
order: 10
section: "10-change-detection"
---

# 10. Change Detection — OnPush, Signals & Zoneless

Comprendere **quando e perché** Angular ri-valuta i template è decisivo per costruire interfacce fluide anche su alberi complessi.

## Concetti Chiave

- **Strategia `Default` + Zone.js**: Zone.js intercetta eventi DOM, `setTimeout` e Promise scatenando un controllo dall’alto verso il basso dell’intero albero componenti. Timer o listener esterni possono causare **zone pollution** (risolvibile con `NgZone.runOutsideAngular`).
- **`ChangeDetectionStrategy.OnPush`**: un componente viene controllato solo quando:
  - cambia il riferimento di un `@Input()` / `input()`;
  - si verifica un evento nel componente o nei suoi figli;
  - cambia un **Signal** letto nel template;
  - emette un Observable legato ad `async` pipe (o si chiama `ChangeDetectorRef.markForCheck()`).
- **Angular Zoneless**: rimuovendo `zone.js` e registrando `provideExperimentalZonelessChangeDetection()`, Angular si affida ai Signals e agli eventi espliciti per aggiornamenti mirati, riducendo bundle e overhead CPU.

## File Reali nello Snapshot Finale (`08-zoneless`)

- [main.ts](code-snapshots/10-change-detection/08-zoneless/src/main.ts) — bootstrap con `provideExperimentalZonelessChangeDetection()`
- [counter.component.ts](code-snapshots/10-change-detection/08-zoneless/src/app/counter/counter.component.ts) — `OnPush` + `signal()` senza Zone.js
- [messages.service.ts](code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages.service.ts) — stato reattivo esposto come `asReadonly()`
- [messages-list.component.ts](code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages-list/messages-list.component.ts) — consumo diretto dei Signals nel template `OnPush`

## Approfondimenti Collegati

- Esplora il diagramma **Change Detection & Lifecycle**
- Prosegui con [11. RxJS & Observables — Flussi Reattivi](./11-rxjs.md)
