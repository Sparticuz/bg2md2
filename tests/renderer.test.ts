import { describe, it, expect } from 'vitest'
import { render } from '../src/renderer.js'
import type { Chapter } from '../src/sources/types.js'
import type { Config } from '../src/config.js'
import { getBook } from '../src/canon.js'

const BASE_CONFIG: Config = {
  version: 'CSB',
  source: 'biblegateway',
  outputDir: './Scripture',
  pathPattern: '{version}/{book}/{book} {chapter}',
  wikilinks: true,
  boldWordsOfJesus: false,
  includeHeaders: false,
  requestDelayMs: 500,
}

const GENESIS_1: Chapter = {
  book: 'Genesis',
  chapter: 1,
  version: 'CSB',
  verses: [
    { number: 1, text: 'In the beginning God created the heavens and the earth.', paragraphIndex: 0 },
    { number: 2, text: 'Now the earth was formless and empty.', paragraphIndex: 0 },
    { number: 3, text: 'God said, "Let there be light."', paragraphIndex: 1 },
  ],
  footnotes: [
    { id: 'fen-CSB-1a', text: 'The Hebrew word for God is Elohim.' },
  ],
  headings: [],
}

describe('render', () => {
  it('produces YAML frontmatter with all required fields', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('version: CSB')
    expect(md).toContain('book: Genesis')
    expect(md).toContain('chapter: 1')
    expect(md).toContain('testament: OT')
    expect(md).toContain('bookNumber: 1')
    expect(md).toContain('totalChapters: 50')
  })

  it('includes next wikilink in frontmatter for chapter 1', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('next: "[[CSB/Genesis/Genesis 2]]"')
    expect(md).not.toContain('prev:')
  })

  it('includes prev wikilink for final chapter', () => {
    const rev22: Chapter = { ...GENESIS_1, book: 'Revelation', chapter: 22, version: 'CSB' }
    const md = render(rev22, BASE_CONFIG, getBook('Revelation')!)
    expect(md).toContain('prev: "[[CSB/Revelation/Revelation 21]]"')
    expect(md).not.toContain('next:')
  })

  it('includes both prev and next for middle chapter', () => {
    const gen2: Chapter = { ...GENESIS_1, chapter: 2 }
    const md = render(gen2, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('prev: "[[CSB/Genesis/Genesis 1]]"')
    expect(md).toContain('next: "[[CSB/Genesis/Genesis 3]]"')
  })

  it('outputs centered HTML title block with subtitle, book name, and chapter number', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('<p align="center">')
    expect(md).toContain('<em>The First Book of Moses,<br/>Commonly Called</em>')
    expect(md).toContain('<strong>Genesis</strong>')
    expect(md).toContain('Chapter 1')
    expect(md).not.toContain('### The First Book of Moses,')
    expect(md).not.toContain('# Genesis')
    expect(md).not.toContain('**1**')
  })

  it('omits subtitle line in HTML title block for books with single title line', () => {
    // Romans has a single title line: "Romans"
    const romans1: Chapter = { ...GENESIS_1, book: 'Romans', chapter: 1, version: 'CSB' }
    const md = render(romans1, BASE_CONFIG, getBook('Romans')!)
    expect(md).toContain('<strong>Romans</strong>')
    expect(md).not.toContain('<em>')
  })

  it('groups verses within same paragraph on one line', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    // Verses 1 and 2 share paragraphIndex 0 — should be on the same line
    expect(md).toContain('<sup>1</sup> In the beginning God created the heavens and the earth. <sup>2</sup> Now the earth was formless and empty.')
  })

  it('separates different paragraph groups with blank lines', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    // Verse 3 is paragraphIndex 1 — should be on its own line, separated by blank line
    expect(md).toContain('<sup>3</sup> God said')
    const v2idx = md.indexOf('Now the earth was formless')
    const v3idx = md.indexOf('<sup>3</sup>')
    // There should be a blank line between them
    expect(md.slice(v2idx, v3idx)).toContain('\n\n')
  })

  it('outputs footnotes after horizontal rule', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    const hrIndex = md.indexOf('\n---\n')
    const footnoteIndex = md.indexOf('[^1]')
    expect(hrIndex).toBeGreaterThan(0)
    expect(footnoteIndex).toBeGreaterThan(hrIndex)
    expect(md).toContain('[^1]: The Hebrew word for God is Elohim.')
  })

  it('includes toc wikilink in frontmatter pointing to book TOC', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('toc: "[[CSB/Genesis/Genesis]]"')
  })

  it('does not output a markdown nav table', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('|:---|---:|')
  })

  it('does not output nav table for middle chapter either', () => {
    const gen2: Chapter = { ...GENESIS_1, chapter: 2 }
    const md = render(gen2, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('|:---|---:|')
  })

  it('includes section headings when includeHeaders is true', () => {
    const config = { ...BASE_CONFIG, includeHeaders: true }
    const chapter: Chapter = {
      ...GENESIS_1,
      headings: [{ beforeVerse: 1, text: 'The Creation' }],
    }
    const md = render(chapter, config, getBook('Genesis')!)
    expect(md).toContain('#### The Creation')
  })

  it('omits section headings when includeHeaders is false', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      headings: [{ beforeVerse: 1, text: 'The Creation' }],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('#### The Creation')
  })

  it('bolds words of Jesus when boldWordsOfJesus is true', () => {
    const config = { ...BASE_CONFIG, boldWordsOfJesus: true }
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [{ number: 1, text: 'He said this.', wordsOfJesus: true, paragraphIndex: 0 }],
    }
    const md = render(chapter, config, getBook('Genesis')!)
    expect(md).toContain('**He said this.**')
  })
})
