---
title: "NestJS Catalogo JSON Strutturato, Validazione Zod & Fallback"
subtitle: "Come data/catalog/ sostituisce le chiamate ripetute a GitHub mantenendo schemi Zod nel Domain e fallback automatico"
category: "Guide Trasversali"
order: 107
---

# NestJS Catalogo JSON Strutturato, Validazione Zod & Fallback

Il Bounded Context **`Catalog`** dimostra in modo concreto il vantaggio della Clean Architecture in `angugit`: inizialmente il catalogo veniva costruito interrogando live la GitHub Trees API; oggi viene caricato istantaneamente da **16 file JSON strutturati e validati con Zod**, mantenendo GitHub come fallback trasparente senza cambiare né il controller né il frontend Angular.

---

## 1. Layout dei 16 File in `data/catalog/`

Al posto di un singolo file monolitico difficile da leggere e versionare, il catalogo adotta una struttura **indice + file per sezione** contenente **solo gli snapshot finali** delle 15 sezioni del corso:

```text
data/catalog/
├── manifest.json                         # Indice generale, commit SHA, timestamp, totali e riferimenti
└── sections/
    ├── 02-essentials.json                # 34 file nello snapshot finale 36-localstorage
    ├── 03-essentials-modules.json        # 37 file nello snapshot finale 04-multiple-modules
    ├── 04-essentials-practice.json
    ├── ...
    └── 16-deployment.json                # 53 file nello snapshot finale 04-resolver-to-signals
```

Ogni file di sezione racchiude:
- `schemaVersion`, `generatedAt`, `sourceCommitSha` (tracciabilità esatta del commit su `main`);
- metadati didattici (`title`, `track`, `level`, `summary`, `keyConcepts`, `studyDocSlug`);
- `finalSnapshotName`, `finalSnapshotPath`, `finalSnapshotGithubUrl`;
- lista e conteggio degli allegati (`attachments`, `attachmentsCount`);
- `highlightedFiles` e `fileTree` completo con `githubUrl` diretto per ogni file.

> **Importante**: i file JSON contengono solo la **struttura e i metadati** (418 riferimenti file), mai il contenuto sorgente del corso. Il codice reale resta sul repository GitHub originale e viene letto on-demand dal Bounded Context `Source Access`.

---

## 2. Schemi Zod nel Layer Domain (`catalog.schema.ts`)

In `server/catalog/domain/catalog.schema.ts`, **Zod v4** funge da **Single Source of Truth** sia per i tipi TypeScript (`z.infer`) sia per la validazione a runtime:

- `CatalogManifestSchema`: valida `schemaVersion: 1`, `repositoryUrl`, `owner`, `repo`, `branch` contro le costanti ufficiali del repository, e controlla che ogni `sectionFile` rispetti la regex `^sections/[a-z0-9-]+\.json$`.
- `CourseSectionFileSchema` & `CourseSectionSchema`: validano metadati, `finalSnapshotPath` dentro `code-snapshots/` senza `..`, e URL GitHub ristretti ai prefissi ufficiali `tree/main/` e `blob/main/`.
- `RepoFolderNodeSchema`: schema ricorsivo costruito con `z.lazy(...)` per validare alberi di cartelle e file a qualsiasi profondità.

```ts
export function parseCatalogManifest(raw: unknown): CatalogManifest {
  return CatalogManifestSchema.parse(raw);
}

export function parseCourseSectionFile(raw: unknown): CourseSectionFile {
  return CourseSectionFileSchema.parse(raw);
}
```

Collocare gli schemi Zod nel **Domain** garantisce che:
1. lo script CLI di generazione (`sync-catalog-json.cli.ts`) e l'adapter di lettura backend (`JsonCatalogRepositoryAdapter`) condividano esattamente gli stessi invarianti;
2. `catalog.model.ts` riesporti direttamente i tipi inferiti (`CourseSection`, `RepoFileEntry`, `RepoFolderNode`), eliminando ogni deriva tra tipi statici e validazione runtime.

---

## 3. Strategia Doppia Sorgente in `GetCourseCatalogUseCase`

Lo Use Case `server/catalog/application/get-course-catalog.use-case.ts` dipende da **due Port** distinte:

```ts
@Injectable()
export class GetCourseCatalogUseCase {
  constructor(
    @Inject(CATALOG_REPOSITORY)
    private readonly catalogRepository: CatalogRepositoryPort,
    @Inject(COURSE_TREE_GATEWAY)
    private readonly courseTreeGateway: CourseTreeGatewayPort
  ) {}

  async execute(): Promise<CourseCatalog> {
    const localCatalog = await this.catalogRepository.loadCatalog();
    if (localCatalog) {
      return localCatalog;
    }
    // Fallback automatico su GitHub Trees API con cache TTL 60 minuti
    const treeItems = await this.courseTreeGateway.fetchCourseTree();
    return {
      ...buildCatalogFromTree(treeItems, SECTION_DIDACTIC_METADATA, UPSTREAM_REPO_URL),
      dataSource: 'github-live',
    };
  }
}
```

### Come funziona `JsonCatalogRepositoryAdapter`
1. Se `data/catalog/manifest.json` non esiste, restituisce `null` attivando il fallback live su GitHub.
2. Se esiste, risolve i percorsi reali con `fs.realpathSync` verificando che `manifest.json` e ogni `sections/<id>.json` rimangano confinati in `data/catalog/sections/` (bloccando traversal e symlink esterni).
3. Valida il manifest e ciascuno dei 15 file di sezione con `parseCatalogManifest` e `parseCourseSectionFile`, verifica la coerenza dell'ID tra manifest e file di sezione e salva il catalogo validato in cache in memoria marcandolo con `dataSource: 'json-catalog'`.

---

## 4. Pipeline di Sincronizzazione (`npm run sync:catalog`)

Lo script `server/catalog/infrastructure/sync-catalog-json.cli.ts` riutilizza gli stessi mattoni del backend (zero duplicazione di logica):

1. Legge l'ultimo `sourceCommitSha` del branch `main` tramite GitHub Commits API (`redirect: 'error'`, timeout 10s, origine verificata).
2. Scarica l'albero del repository tramite `GitHubTreeGatewayAdapter`.
3. Invoca la policy pura **`buildCatalogFromTree`** (`catalog/domain/`) unendo i metadati didattici di `SECTION_DIDACTIC_METADATA`.
4. Valida **tutti i 16 payload** con Zod **prima** di scrivere su disco.
5. Rimuove eventuali vecchi `.json` orfani in `data/catalog/sections/` e scrive i file formattati a 2 spazi.

Quando il repository del corso viene aggiornato su GitHub, basta eseguire:

```bash
npm run sync:catalog
```

---

## Collegamenti nella Serie

- Precedente: [I 4 Layer, Dependency Rule, Port & Adapter in NestJS](nestjs-clean-architecture-layers.md)
- Prossima guida: [Testing Domain Puro, Sicurezza & Evoluzione](nestjs-testing-sicurezza-ddd.md)
- Torna alla [Panoramica DDD & Clean Architecture](architettura-nestjs-ddd.md)
