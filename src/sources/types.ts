export interface Verse {
  number: number
  /** Cleaned text. Inline verse numbers appear as <sup>N</sup> within paragraphs. */
  text: string
  wordsOfJesus?: boolean
}

export interface Footnote {
  /** Reference id without caret, e.g. "ref_1" */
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
