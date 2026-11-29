---
title: "NestJS Clean Architecture: I 4 Layer, Port & Adapter"
subtitle: "Dependency Rule, Symbol token, Use Case orchestratori e Controller sottili nel backend di angugit"
category: "Guide Trasversali"
order: 106
---

# NestJS Clean Architecture: I 4 Layer, Port & Adapter

Ogni Bounded Context in `angugit` (`catalog`, `study-docs`, `source-access`) applica la stessa struttura interna a **4 layer concentrici** ispirata alla **Clean Architecture** e all'**Architettura Esagonale (Ports & Adapters)**.

---

## 1. La Dependency Rule (Regola delle Dipendenze)

```text
Presentation (Controller NestJS) ──▶ Application (Use Case + Ports) ──▶ Domain (TS Puro)
                                                 ▲
Infrastructure (FS / GitHub / JSON) ─────────────┘  (implementa le Ports)
```

Il principio fondamentale è unidirezionale:
- **`domain/`** non importa nulla dagli altri layer (e nulla da `@nestjs/*` o I/O).
- **`application/`** importa solo `domain/` e definisce interfacce astratte (**Ports**).
- **`infrastructure/`** importa `application/` (per implementare le Ports) e `domain/` (per costruire/validare modelli), contenendo tutti i dettagli di filesystem, `fetch()`, cache e CLI.
- **`presentation/`** importa solo gli Use Case di `application/` e i tipi di `domain/`, traducendo le richieste HTTP in chiamate applicative e gli errori di dominio in risposte HTTP.

---

## 2. Responsabilità di Ciascun Layer in `angugit`

### Layer 1 — `domain/` (Cuore Puro)
Contiene:
- **Modelli & Value Object**: `CourseCatalog`, `CourseSection`, `StudyDocSummary`, `SourceFileDocument`, `SafeRepoPath`.
- **Policy Pure**: `buildCatalogFromTree`, `selectFinalSnapshotName`, `buildFolderTree`, `pickHighlightedFiles`, `validateSafePathPolicy`, `buildRemoteSourceUrls`.
- **Parser & Schemi di Invarianti**: `parseStudyDocDetail`, `isValidStudyDocSlug`, `parseCatalogManifest`, `parseCourseSectionFile`.

Tutte queste funzioni sono deterministiche: dato lo stesso input restituiscono sempre lo stesso output, senza side effect.

### Layer 2 — `application/` (Use Case & Ports)
Ogni azione significativa dell'utente corrisponde a uno **Use Case** dedicato con un singolo metodo `execute(...)`:

| Contesto | Use Case | Port Utilizzate (`Symbol`) |
| --- | --- | --- |
| `Catalog` | `GetCourseCatalogUseCase` | `CATALOG_REPOSITORY`, `COURSE_TREE_GATEWAY` |
| `Study Docs` | `ListStudyDocsUseCase`, `GetStudyDocBySlugUseCase` | `STUDY_DOC_REPOSITORY` |
| `Source Access` | `ReadSourceFileUseCase` | `LOCAL_SOURCE_FILE_READER`, `REMOTE_SOURCE_FILE_READER` |

Esempio reale di **Port** (`server/catalog/application/catalog-repository.port.ts`):

```ts
export const CATALOG_REPOSITORY = Symbol('CATALOG_REPOSITORY');

export interface CatalogRepositoryPort {
  loadCatalog(): Promise<CourseCatalog | null>;
}
```

### Layer 3 — `infrastructure/` (Adapters)
Implementa le Port per tecnologie specifiche:
- `JsonCatalogRepositoryAdapter` → legge e valida `data/catalog/manifest.json` e i 15 `sections/*.json`.
- `GitHubTreeGatewayAdapter` → interroga `api.github.com/.../git/trees/main?recursive=1` con cache 60 minuti e deduplicazione di richieste concorrenti (`inflightPromise`).
- `FsStudyDocRepositoryAdapter` → elenca e legge `docs/study/*.md` usando il confinamento locale.
- `FsConfinedFileReaderAdapter` e `GitHubRawFileReaderAdapter` → leggono rispettivamente file locali in `docs/study/` e sorgenti remoti da `raw.githubusercontent.com`.

### Layer 4 — `presentation/` (Controller NestJS Sottili)
I controller non contengono logica di business, non toccano `fs` e non costruiscono URL. Traducono i **risultati tipizzati (Discriminated Union)** restituiti dagli Use Case in eccezioni HTTP NestJS:

```ts
@Controller('api/files')
export class SourceFilesController {
  constructor(
    @Inject(ReadSourceFileUseCase)
    private readonly readSourceFileUseCase: ReadSourceFileUseCase
  ) {}

  @Get()
  async readFile(@Query('path') filePath?: string): Promise<SourceFileDocument> {
    const result = await this.readSourceFileUseCase.execute(filePath);
    if (!result.ok) {
      switch (result.code) {
        case 'FORBIDDEN_PATH':
        case 'DISALLOWED_EXTENSION':
          throw new ForbiddenException(result.message);
        case 'NOT_FOUND':
          throw new NotFoundException(result.message);
        case 'FILE_TOO_LARGE':
          throw new PayloadTooLargeException(result.message);
        case 'UPSTREAM_ERROR':
          throw new BadGatewayException(result.message);
        default:
          throw new BadRequestException(result.message);
      }
    }
    return result.document;
  }
}
```

Nota l'uso della **Discriminated Union** (`{ ok: true; document } | { ok: false; code; message }`): il layer Application non lancia `NotFoundException` o `ForbiddenException` (che sono classi HTTP di NestJS!), ma restituisce codici semantici di dominio.

---

## 3. Dependency Inversion in NestJS con `Symbol` e `@Inject`

Poiché TypeScript rimuove le `interface` a runtime, NestJS non può iniettare direttamente un'interfaccia come `LocalSourceFileReaderPort`. In `angugit` adottiamo due accorgimenti rigorosi:

1. **Token `Symbol` univoci** esportati insieme alla Port (`CATALOG_REPOSITORY`, `STUDY_DOC_REPOSITORY`, `LOCAL_SOURCE_FILE_READER`, `REMOTE_SOURCE_FILE_READER`).
2. **Decoratore `@Inject(TOKEN)` esplicito** su ogni parametro di costruttore nei controller e negli Use Case, così la Dependency Injection funziona in modo deterministico anche senza affidarsi esclusivamente ai metadati `emitDecoratorMetadata`.

Il collegamento concreto avviene solo nel modulo del Bounded Context, ad esempio in `server/source-access/source-access.module.ts`:

```ts
@Module({
  controllers: [SourceFilesController],
  providers: [
    ReadSourceFileUseCase,
    { provide: LOCAL_SOURCE_FILE_READER, useClass: FsConfinedFileReaderAdapter },
    { provide: REMOTE_SOURCE_FILE_READER, useClass: GitHubRawFileReaderAdapter },
  ],
})
export class SourceAccessModule {}
```

---

## 4. Flusso End-to-End di una Richiesta Reale

Seguiamo cosa accade quando l'utente clicca un file nell'Esploratore (`GET /api/files?path=code-snapshots/02-essentials/36-localstorage/src/main.ts`):

1. **`SourceFilesController`** (`presentation/`) riceve la query `path` e chiama `ReadSourceFileUseCase.execute(path)`.
2. **`ReadSourceFileUseCase`** (`application/`) valida il percorso con **`validateSafePathPolicy`** (`shared/domain/`).
3. La policy verifica che il percorso sia normalizzato, senza `..`, dentro `code-snapshots/` e con estensione `.ts`, restituendo `matchedRoot: 'code-snapshots'`.
4. Lo Use Case instrada la lettura alla Port `REMOTE_SOURCE_FILE_READER`.
5. **`GitHubRawFileReaderAdapter`** (`infrastructure/`) usa la policy **`buildRemoteSourceUrls`** (`source-access/domain/`) per generare gli URL verso `raw.githubusercontent.com` e `github.com/.../blob/...`, scarica il file con timeout e limite `512 KB`.
6. Lo Use Case arricchisce il documento con `resolveLanguageFromExtension` e `countLines` (`source-access/domain/`) e restituisce `{ ok: true, document }`.
7. Il Controller serializza `document` come JSON `200 OK` per il Source Code Drawer Angular.

---

## Collegamenti nella Serie

- Precedente: [Bounded Context, Linguaggio Ubiquo & Shared Kernel](nestjs-ddd-bounded-contexts.md)
- Prossima guida: [Catalogo JSON Strutturato, Validazione Zod & Fallback](nestjs-catalogo-json-zod.md)
- Torna alla [Panoramica DDD & Clean Architecture](architettura-nestjs-ddd.md)
