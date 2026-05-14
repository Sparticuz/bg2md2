# bg2md — Design Spec

**Date:** 2026-05-14  
**Status:** Approved

---

## Overview

`bg2md` is a TypeScript CLI tool that fetches Bible text from online sources (initially BibleGateway) and writes it as Obsidian-compatible markdown files. Output is structured for use with the [local-bible-ref](https://github.com/camelChief/local-bible-ref) Obsidian plugin and follows the [camelChief markdown format](https://github.com/camelChief/markdown-webp).

---

## Goals

- Fetch any Bible translation available on BibleGateway (user-specified, default CSB)
- Write one markdown file per chapter
- Output compatible with the local-bible-ref Obsidian plugin
- Wikilinks for prev/next navigation
- Dataview-compatible YAML frontmatter
- Configurable via `bg2md.config.json`
- Source abstraction to support additional providers (Bolls Life, YouVersion, etc.) in future

---

## Architecture

**Approach:** Monolithic CLI with clean internal module boundaries and a `Source` interface for extensibility.

### Module Structure

```
src/
  cli.ts              — entry point; arg parsing via commander
  config.ts           — load, validate, and type bg2md.config.json
  canon.ts            — static book list, chapter counts, testament, ordering, display titles
  sources/
    types.ts          — Source interface and Chapter/Verse/Footnote types
    biblegateway.ts   — BibleGateway scraping implementation (cheerio)
  renderer.ts         — Chapter + Config → markdown string
  writer.ts           — resolve output path from pattern, mkdir, write file
  index.ts            — orchestrator: iterates books/chapters, calls source → renderer → writer
```

### Key Interfaces

```ts
interface Source {
  fetchChapter(book: string, chapter: number, version: string): Promise<Chapter>
}

interface Chapter {
  book: string
  chapter: number
  version: string
  verses: Verse[]
  footnotes: Footnote[]
  headings?: SectionHeading[]
}

interface Verse {
  number: number
  text: string         // cleaned plain text with inline <sup>N</sup> verse number markers
  wordsOfJesus?: boolean
}

interface Footnote {
  id: string           // e.g. "ref_1"
  text: string
}

interface SectionHeading {
  beforeVerse: number
  text: string
}
```

---

## Configuration

File: `bg2md.config.json` (located in working directory or passed via `--config` flag).

```json
{
  "version": "CSB",
  "source": "biblegateway",
  "outputDir": "./Scripture",
  "pathPattern": "{version}/{book}/{book} {chapter}",
  "wikilinks": true,
  "boldWordsOfJesus": false,
  "includeHeaders": false,
  "requestDelayMs": 500,
  "books": ["Genesis", "Exodus"]
}
```

| Field | Type | Default | Description |
|---|---|---|---|
| `version` | string | `"CSB"` | BibleGateway version code |
| `source` | string | `"biblegateway"` | Which source to use |
| `outputDir` | string | `"./Scripture"` | Root output directory |
| `pathPattern` | string | `"{version}/{book}/{book} {chapter}"` | File path pattern (relative to outputDir) |
| `wikilinks` | boolean | `true` | Use `[[wikilinks]]` for navigation |
| `boldWordsOfJesus` | boolean | `false` | Wrap words of Jesus in `**bold**` |
| `includeHeaders` | boolean | `false` | Include editorial section headings |
| `requestDelayMs` | number | `500` | Delay between HTTP requests (ms) |
| `books` | string[] | all 66 | Subset of books to fetch; omit for full Bible |

**Pattern variables:** `{version}`, `{book}`, `{chapter}`, `{chapterPadded}` (zero-padded).

---

## Data Flow

1. CLI parses args, merges with `bg2md.config.json`
2. Builds ordered list of `(book, chapter)` pairs from `canon.ts` (filtered by `books` config)
3. Instantiates the configured `Source`
4. For each `(book, chapter)`:
   - Call `source.fetchChapter(book, chapter, version)`
   - Pass result to `renderer.render(chapter, config)`
   - Pass markdown string to `writer.write(chapter, config, markdown)`
   - Wait `requestDelayMs` before next request
5. Log progress to stdout

---

## BibleGateway Source

- Fetches: `https://www.biblegateway.com/passage/?search={book}+{chapter}&version={version}&interface=print`
- Parses HTML with `cheerio`
- Extracts: verse text, verse numbers, footnotes, section headings, words of Jesus
- Cleans: removes cross-reference spans, audio links, and other BibleGateway UI artifacts
- Verse text stored as cleaned text with inline `<sup>N</sup>` verse number markers preserved for multi-verse paragraphs

---

## Output Format

**File path example:** `Scripture/CSB/Genesis/Genesis 1.md`

**YAML Frontmatter:**
```yaml
---
version: CSB
book: Genesis
chapter: 1
testament: OT
bookNumber: 1
totalChapters: 50
next: "[[CSB/Genesis/Genesis 2]]"
---
```
- `prev` omitted on chapter 1; `next` omitted on final chapter
- Wikilinks use the full path from `outputDir` root so they resolve correctly in Obsidian

**Body:**
```markdown
### The First Book of Moses,
### Commonly Called
# Genesis

**1** <sup>1</sup> In the beginning God created the heavens and the earth...

---

[[CSB/Genesis/Genesis 2|Next →]]

[^ref_1]: The Hebrew word rendered "God" is "Elohim".
```

- `**1**` bold chapter number at top (required by local-bible-ref parser)
- Verse numbers as `<sup>N</sup>` inline (required by local-bible-ref)
- Horizontal rule `---` separates body from navigation/footnotes
- Navigation uses wikilinks when `wikilinks: true`, relative markdown links otherwise
- Book display title lines stored in `canon.ts`

---

## canon.ts

Static data file containing for each of the 66 canonical books:
- Full name (e.g. `"Genesis"`)
- Display title lines (e.g. `["The First Book of Moses,", "Commonly Called", "Genesis"]`)
- Abbreviation
- Testament (`OT` | `NT`)
- Book number (1–66)
- Chapter count

---

## CLI Interface

```
bg2md [options]

Options:
  --config <path>     Path to config file (default: ./bg2md.config.json)
  --version <code>    Bible version code (overrides config)
  --output <dir>      Output directory (overrides config)
  --books <names...>  Specific books to fetch (overrides config)
  --dry-run           Print paths without writing files
  -v, --verbose       Verbose logging
  -h, --help          Show help
```

---

## Error Handling

- HTTP errors (4xx/5xx): log and skip chapter; continue with rest
- Rate limiting (429): back off exponentially, retry up to 3 times
- Parse errors: log warning with book/chapter context; skip
- Missing config file: use defaults, proceed
- Invalid config values: fail fast with a clear error message

---

## Tooling

- **Runtime:** Node.js 18+
- **Language:** TypeScript 5
- **Build:** tsup (single CJS bundle with shebang)
- **Dependencies:** `commander`, `cheerio`, `node-fetch` (or native fetch in Node 18)
- **Dev dependencies:** `typescript`, `tsup`, `vitest`
- **Package:** published to npm as `bg2md` with `bin` entry

---

## Testing

- Unit tests for `renderer.ts` (given a `Chapter` fixture, assert markdown output)
- Unit tests for `canon.ts` (book lookup, chapter counts)
- Unit tests for `config.ts` (validation, defaults)
- Integration test for `biblegateway.ts` (live fetch of one chapter, verify structure — skipped in CI)

---

## Out of Scope (v1)

- YouVersion source (interface ready; implementation deferred)
- Bolls Life API source (interface ready; implementation deferred)
- Book-level index files (e.g. `Genesis.md` linking all chapters)
- Resume/incremental fetch (re-run overwrites existing files)
- GUI or interactive mode
