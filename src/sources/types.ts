export interface Verse {
  number: number
  /** Text with inline footnote markers already embedded as [^id] */
  text: string
  wordsOfJesus?: boolean
  /** Which paragraph block this verse belongs to (0-indexed, for grouping in renderer) */
  paragraphIndex: number
}

export interface Footnote {
  /** Original BibleGateway footnote id, e.g. "fen-WEB-1a" */
  id: string
  text: string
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
  headings: SectionHeading[]
}

export interface Source {
  fetchChapter(book: string, chapter: number, version: string): Promise<Chapter>
}
