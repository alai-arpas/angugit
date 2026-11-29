---
title: "NestJS DDD: Testing Domain Puro, Sicurezza & Evoluzione"
subtitle: "Strategia di test con node:test senza avviare NestJS, confini di sicurezza e guida pratica per estendere angugit"
category: "Guide Trasversali"
order: 108
---

# NestJS DDD: Testing Domain Puro, Sicurezza & Evoluzione

Il valore misurabile di DDD + Clean Architecture emerge nel **testing** e nella **manutenibilità nel tempo**: in `angugit`, l'intera suite di **36 test unitari** (backend NestJS + domain frontend Angular) gira in circa **2 secondi** usando `node:test` tramite `tsx --test`, senza avviare il server HTTP, senza toccare GitHub e senza bisogno di `Test.createTestingModule`.

---

## 1. Piramide dei Test in `angugit` (`npm test`)

| Livello | File di Test Reali in `server/` | Cosa Verifica |
| --- | --- | --- |
| **Domain Policy & Parser** | `catalog-builder.policy.test.ts`, `study-doc.parser.test.ts`, `safe-repo-path.policy.test.ts`, `remote-source-url.policy.test.ts` | Selezione snapshot finali, albero file, parsing front-matter, blocco traversal e URL sicuri |
| **Domain Zod Schemas** | `catalog.schema.test.ts` | Accettazione manifest/sezioni validi e rifiuto di `sectionFile` con `../`, URL non fidati e `schemaVersion` errate |
| **Application Use Cases** | `get-course-catalog.use-case.test.ts`, `study-docs.use-cases.test.ts`, `read-source-file.use-case.test.ts` | Orchestrazione con finte Port in memoria (JSON primario vs fallback GitHub, routing locale/remoto, codici errore) |
| **Infrastructure Confinement** | `json-catalog-repository.adapter.test.ts`, `local-path-confinement.test.ts` | Directory temporanee (`fs.mkdtempSync`), rifiuto JSON manomessi e blocco di symlink che escono dal perimetro |

### Perché testare gli Use Case senza NestJS?
Perché uno Use Case è una normale classe TypeScript che riceve le sue Port nel costruttore. Nei test di `GetCourseCatalogUseCase`, ad esempio, passiamo due semplici oggetti fake in memoria:

```ts
const useCase = new GetCourseCatalogUseCase(
  { loadCatalog: async () => fakeJsonCatalog },
  {
    fetchCourseTree: async () => {
      throw new Error('GitHub non deve essere chiamato quando il catalogo JSON è presente');
    },
  }
);
```

Questo rende i test deterministici, istantanei e resistenti ai refactor dell'infrastruttura.

### Verifica Automatica della Purezza del Domain
Una regola chiave del progetto è che nessun file nei layer `domain/` importi framework o I/O:

```bash
! grep -rnE "from ['\"]@nestjs/|from ['\"]node:fs['\"]|fetch\(" server/*/domain server/shared/domain
```

Se qualcuno introduce accidentalmente un import di `@nestjs/common` o `node:fs` nel dominio, il controllo fallisce immediatamente.

---

## 2. Difesa in Profondità (Sicurezza nei Confini)

In `angugit` la sicurezza non è affidata a un solo controllo nel controller, ma è distribuita su **3 barriere indipendenti**:

1. **Barriera Domain (Policy Pure)**:
   - `validateSafePathPolicy` normalizza il percorso, rifiuta caratteri nulli, backslash, path assoluti, `..`, file nascosti (`.env`, `.git`), parole chiave sensibili (`secret`, `credential`, `.pem`, `.key`) e limita root (`code-snapshots/`, `docs/study/`) ed estensioni (`.ts`, `.html`, `.css`, `.scss`, `.json`, `.md`).
   - `CatalogManifestSchema` e `CourseSectionFileSchema` (Zod) rifiutano qualsiasi `githubUrl` fuori dal repository ufficiale `alai-arpas/angular-complete-guide-course-resources`.
2. **Barriera Infrastructure (Confinamento I/O)**:
   - **Disco**: `local-path-confinement.ts` e `JsonCatalogRepositoryAdapter` usano `fs.realpathSync` dopo `path.resolve`, bloccando anche eventuali **symlink** che puntano fuori da `docs/study/` o `data/catalog/sections/`.
   - **Rete**: `GitHubTreeGatewayAdapter`, `GitHubRawFileReaderAdapter` e `sync-catalog-json.cli.ts` verificano `url.origin` e `url.protocol === 'https:'` contro costanti fisse (`api.github.com`, `raw.githubusercontent.com`), disabilitano i redirect (`redirect: 'error'`), applicano timeout da 10 secondi e limitano la lettura file a `512 KB`.
3. **Barriera Presentation (HTTP)**:
   - `main.ts` imposta `X-Content-Type-Options: nosniff` e `Referrer-Policy: no-referrer`.
   - I controller mappano gli errori di dominio in codici HTTP coerenti (`400`, `403`, `404`, `413`, `502`) senza esporre stack trace o percorsi assoluti del server.

---

## 3. Guida Pratica: Come Estendere il Backend in Stile DDD

### Scenario A — Sostituire un Adapter (es. da JSON su disco a PostgreSQL o Redis)
1. Crea un nuovo adapter in `server/catalog/infrastructure/pg-catalog-repository.adapter.ts` che implementa `CatalogRepositoryPort`.
2. Valida i dati letti tramite `parseCourseSectionFile` o `CourseSectionSchema`.
3. Cambia **una sola riga** in `server/catalog/catalog.module.ts` (`useClass: PgCatalogRepositoryAdapter`).
4. **Zero modifiche** a `domain/`, `GetCourseCatalogUseCase` e `CatalogController`.

### Scenario B — Aggiungere un Nuovo Bounded Context (es. `bookmarks` o `progress`)
1. Crea `server/<contesto>/` con le 4 cartelle standard: `domain/`, `application/`, `infrastructure/`, `presentation/`.
2. Parti sempre da `domain/`: scrivi modelli, invarianti e i relativi `.test.ts` in TypeScript puro.
3. Definisci in `application/` la Port con un `Symbol` token e gli Use Case con risultati tipizzati (`{ ok: true; ... } | { ok: false; code; message }`).
4. Implementa l'adapter concreto in `infrastructure/` e un controller sottile in `presentation/`.
5. Crea `<contesto>.module.ts` per fare il binding Port → Adapter e registralo nella Composition Root `server/app.module.ts`.

---

## Collegamenti nella Serie

- Torna alla [Panoramica DDD & Clean Architecture](architettura-nestjs-ddd.md)
- Rivedi i [Bounded Context, Linguaggio Ubiquo & Shared Kernel](nestjs-ddd-bounded-contexts.md)
- Rivedi [I 4 Layer, Dependency Rule, Port & Adapter in NestJS](nestjs-clean-architecture-layers.md)
- Rivedi [Catalogo JSON Strutturato, Validazione Zod & Fallback](nestjs-catalogo-json-zod.md)
- Consulta il [Percorso Pratico Angular (Livelli 1 → 4)](percorso-pratico.md)
