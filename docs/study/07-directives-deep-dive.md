---
title: "07. Directives — Deep Dive & Host Directives"
subtitle: "Attribute directives, structural directives, DI nelle direttive e Directive Composition API"
category: "Sezioni del Corso"
order: 7
section: "07-directives-deep-dive"
---

# 07. Directives — Deep Dive & Host Directives

Le direttive permettono di estendere il comportamento di elementi DOM e componenti senza duplicare logica nei template.

## Concetti Chiave

- **Attribute Directives**: modificano aspetto o comportamento di un elemento esistente (es. `SafeLinkDirective` su `a[appSafeLink]` che intercetta il click e aggiunge parametri query o conferma l’uscita).
- **Structural Directives**: controllano l’inserimento o la rimozione di porzioni di DOM tramite `TemplateRef` e `ViewContainerRef` (es. `AuthDirective` che reagisce a un Signal di ruolo utente via `effect()`).
- **Dependency Injection nelle Direttive**: una direttiva può iniettare `ElementRef`, servizi applicativi (`AuthService`) o altre direttive presenti sullo stesso host.
- **Directive Composition (`hostDirectives`)**: consente di comporre comportamenti riutilizzabili (es. `LogDirective`) direttamente sulla definizione di componenti o altre direttive.

## File Reali nello Snapshot Finale (`05-hostdirectives`)

- [safe-link.directive.ts](code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/safe-link.directive.ts) — attribute directive con `input()`, `host` listener e `ElementRef`
- [auth.directive.ts](code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.directive.ts) — structural directive basata su `effect()`, `TemplateRef` e `ViewContainerRef`
- [log.directive.ts](code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/log.directive.ts) — direttiva riutilizzabile composta tramite `hostDirectives`
- [auth.component.ts](code-snapshots/07-directives-deep-dive/05-hostdirectives/src/app/auth/auth.component.ts) — utilizzo di `hostDirectives: [LogDirective]`

## Approfondimenti Collegati

- Prosegui con [08. Trasformare Valori con le Pipes](./08-pipes-deep-dive.md)
- Approfondisci la DI in [09. Services & Dependency Injection Gerarchica](./09-services-deep-dive.md)
