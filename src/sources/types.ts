export interface Verse {
  number: number
  /** Text with inline footnote markers already embedded as [^id] */
  text: string
  wordsOfJesus?: boolean
  poetry?: boolean
  /** True when the verse has a prose intro line before the poetry block (e.g. "And the man said:") */
  poetryIntro?: boolean
  /** Which paragraph block this verse belongs to (0-indexed, for grouping in renderer) */
  paragraphIndex: number
}

export interface Footnote {
  /** Original BibleGateway footnote id, e.g. "fen-WEB-1a" */
  id: string
  text: string
}

export interface CrossRef {
  /** Original BibleGateway crossref id, e.g. "cen-CSB-57A" */
  id: string
  /** Short letter label, e.g. "A" */
  label: string
  /** Full reference text, e.g. "Matthew 10:16, 2 Corinthians 11:3" */
  refs: string
}

export interface SectionHeading {
  /** This heading appears before this verse number */
  beforeVerse: number
  text: string
}

export interface Chapter {
  book: string
  chapter: number
  version: string
  verses: Verse[]
  footnotes: Footnote[]
  crossRefs: CrossRef[]
  headings: SectionHeading[]
}

export interface Source {
  fetchChapter(book: string, chapter: number, version: string): Promise<Chapter>
}
