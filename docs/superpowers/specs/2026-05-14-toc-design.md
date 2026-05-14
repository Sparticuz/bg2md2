# TOC Feature Design — 2026-05-14

## Overview

Generate two kinds of table-of-contents files automatically at the end of every `bg2md` run:

1. **Per-book TOC** — one file per book, inside the book folder
2. **Whole-Bible TOC** — one file per version, at the version root

---

## Files Generated

| File path | Description |
|---|---|
| `{outputDir}/{version}/{book}/{book}.md` | Per-book TOC |
| `{outputDir}/{version}/Bible.md` | Whole-Bible TOC |

Example with `outputDir=./Scripture`, `version=CSB`:

- `Scripture/CSB/Genesis/Genesis.md`
- `Scripture/CSB/Bible.md`

---

## Per-Book TOC Format

```markdown
---
version: CSB
book: Genesis
type: toc
---

<p align="center">
<em>The First Book of Moses,<br/>Commonly Called</em><br/>
<strong>Genesis</strong>
</p>

## Table of Contents

- [[CSB/Genesis/Genesis 1|Chapter 1]]
  - The Creation
  - The Sixth Day
- [[CSB/Genesis/Genesis 2|Chapter 2]]
  - A Helper for the Man
```

**Rules:**
- Centered HTML title block uses the same format as chapter files (subtitle lines in `<em>`, book name in `<strong>`).
- Each chapter is a wikilink using the full path from `outputDir` root: `[[{version}/{book}/{book} {N}|Chapter N]]`
- Section headings from the chapter's `headings[]` array are listed as indented sub-bullets under each chapter link.
- Sub-bullets are always shown regardless of the `includeHeaders` config setting (TOC is independent of chapter rendering).
- If a chapter has no headings, only the chapter link line is emitted (no sub-bullets).

---

## Whole-Bible TOC Format

```markdown
---
version: CSB
type: toc
---

# CSB

## Old Testament

- [[CSB/Genesis/Genesis|Genesis]]
- [[CSB/Exodus/Exodus|Exodus]]
- ...

## New Testament

- [[CSB/Matthew/Matthew|Matthew]]
- ...
```

**Rules:**
- Books are grouped under `## Old Testament` and `## New Testament` headers.
- Each book links to the per-book TOC file: `[[{version}/{book}/{book}|{book}]]`
- All 66 canonical books are listed regardless of which books were fetched in the current run (books not yet fetched will have broken links until fetched).

---

## Implementation

### New module: `src/toc.ts`

Two exported functions:

```typescript
export function renderBookToc(version: string, book: BookMeta, chapters: Chapter[]): string
export function renderBibleToc(version: string): string
```

- `renderBookToc` takes the accumulated fetched chapters for a single book and renders the per-book TOC markdown.
- `renderBibleToc` uses the static canon data (`getAllBooks()`) and needs only `version` — no chapter data required.
- Both return a markdown string; writing to disk is handled by the orchestrator via existing `writeChapter`-style logic.

### Orchestrator changes (`src/index.ts`)

- Accumulate successfully fetched `Chapter` objects in memory (currently they are written and discarded).
- After all chapters are fetched and written, group chapters by book, then:
  - Call `renderBookToc` + write for each book that had at least one chapter fetched.
  - Call `renderBibleToc` + write once for the version.
- `--dry-run` skips TOC file writes (same as chapter writes).

### Writer changes (`src/writer.ts`)

- Add `writeToc(filePath: string, content: string): Promise<void>` — same implementation as `writeChapter` minus the chapter-specific path resolution. Or reuse `writeChapter`'s `fs.mkdir` + `fs.writeFile` logic directly.

### No schema changes

`Chapter` already carries `headings: SectionHeading[]`. No new fields needed on any type.

---

## Testing

- Unit tests in `tests/toc.test.ts`
- `renderBookToc`: verify frontmatter fields, centered title HTML, chapter wikilinks, section heading sub-bullets, and the no-headings case.
- `renderBibleToc`: verify OT/NT grouping headers, book wikilinks for a sample of books.
- Orchestrator integration: verify TOC files are written to correct paths after a run (can use existing dry-run / mock patterns).

---

## Out of Scope

- Linking TOC files back from chapter files (chapter files don't need a "back to TOC" link).
- TOC for partial runs that only fetch some chapters of a book — the book TOC only lists chapters actually fetched in that run. Re-running the full book overwrites with a complete TOC.
