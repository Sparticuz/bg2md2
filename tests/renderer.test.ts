import { describe, it, expect } from 'vitest'
import { render } from '../src/renderer'
import type { Chapter } from '../src/sources/types'
import type { Config } from '../src/config'
import { getBook } from '../src/canon'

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
    { number: 1, text: 'In the beginning God created the heavens and the earth.' },
    { number: 2, text: 'Now the earth was formless and empty.' },
  ],
  footnotes: [
    { id: 'ref_1', text: 'The Hebrew word for God is Elohim.' },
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

  it('outputs display title heading block', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('### The First Book of Moses,')
    expect(md).toContain('### Commonly Called')
    expect(md).toContain('# Genesis')
  })

  it('outputs bold chapter number', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('**1**')
  })

  it('outputs verse text with sup markers', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('<sup>1</sup> In the beginning')
    expect(md).toContain('<sup>2</sup> Now the earth')
  })

  it('outputs footnotes after horizontal rule', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    const hrIndex = md.indexOf('\n---\n')
    const footnoteIndex = md.indexOf('[^ref_1]')
    expect(hrIndex).toBeGreaterThan(0)
    expect(footnoteIndex).toBeGreaterThan(hrIndex)
    expect(md).toContain('[^ref_1]: The Hebrew word for God is Elohim.')
  })

  it('outputs wikilink navigation after horizontal rule', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('[[CSB/Genesis/Genesis 2|Next →]]')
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
      verses: [{ number: 1, text: 'He said this.', wordsOfJesus: true }],
    }
    const md = render(chapter, config, getBook('Genesis')!)
    expect(md).toContain('**He said this.**')
  })
})
