---
title: "Risorse & Documentazione Tecnica Ufficiale"
subtitle: "Riferimenti verificati Angular, TypeScript, RxJS, Playwright e sicurezza OWASP"
category: "Guide Trasversali"
order: 203
---

# Risorse & Documentazione Tecnica Ufficiale

Raccolta curata di documentazione ufficiale e standard di riferimento per approfondire i temi del corso. Tutti i collegamenti esterni si aprono in una nuova scheda sicura.

## Angular (Documentazione Ufficiale `angular.dev`)

- [Angular Docs — Guida Ufficiale](https://angular.dev/overview) — panoramica completa del framework moderno (Standalone, Signals, Control Flow).
- [Angular Signals Guide](https://angular.dev/guide/signals) — `signal()`, `computed()`, `effect()`, `linkedSignal` e `model()`.
- [Dependency Injection in Angular](https://angular.dev/guide/di) — gerarchia degli injector, `InjectionToken`, resolution modifiers e `inject()`.
- [Change Detection & Zoneless](https://angular.dev/guide/experimental/zoneless) — strategia `OnPush` e migrazione verso applicazioni senza Zone.js.
- [Angular Router & Guards](https://angular.dev/guide/routing) — `withComponentInputBinding`, resolvers funzionali, `canMatch` e `canDeactivate`.
- [Deferrable Views (`@defer`)](https://angular.dev/guide/templates/defer) — code splitting dichiarativo nel template.
- [Angular Security Best Practices](https://angular.dev/best-practices/security) — prevenzione XSS, sanitizzazione e Trusted Types.

## TypeScript & Reattività (RxJS)

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) — sistema di tipi avanzato, generics, narrowing e `strict` mode.
- [RxJS Official Documentation](https://rxjs.dev/guide/overview) — Observable, Subject, operatori di trasformazione e gestione errori.
- [Learn RxJS Operators](https://rxjs.dev/api) — catalogo API ufficiale degli operatori pipeable (`switchMap`, `catchError`, `combineLatest`).

## Testing, Automazione & Sicurezza Applicativa

- [Node.js Built-in Test Runner (`node:test`)](https://nodejs.org/api/test.html) — test unitari rapidi senza dipendenze esterne per il layer di dominio puro.
- [Playwright Documentation](https://playwright.dev/docs/intro) — testing end-to-end affidabile, locator accessibili e verifica cross-viewport.
- [OWASP Top Ten](https://owasp.org/www-project-top-ten/) — rischi di sicurezza critici per applicazioni web.
- [OWASP Path Traversal Cheat Sheet](https://owasp.org/www-community/attacks/Path_Traversal) — principi di canonizzazione (`realpath`) e allowlist per accesso sicuro al filesystem.
- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) — difesa in profondità contro iniezioni HTML/JS.

## Corso & Repository di Riferimento

- [Academind — Angular - The Complete Guide](https://pro.academind.com/p/angular-the-complete-guide1) — pagina ufficiale del corso.
- [Repository Sorgente del Corso su GitHub](https://github.com/alai-arpas/angular-complete-guide-course-resources) — snapshot originali preservati intatti in `code-snapshots/` e `attachments/`.

Torna al [Percorso Pratico (Livelli 1 → 4)](./percorso-pratico.md) o alla [Checklist & Confronto Pattern](./checklist-pattern.md).
