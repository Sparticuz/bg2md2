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
  includeFootnotes: true,
  includeCrossRefs: false,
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
  crossRefs: [],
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

  it('includes verseCount and wordCount in frontmatter', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('verseCount: 3')
    // 3 verses: "In the beginning..." (10 words) + "Now the earth..." (7) + "God said..." (5) = 22
    expect(md).toMatch(/wordCount: \d+/)
  })

  it('includes footnoteCount when footnotes exist', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('footnoteCount: 1')
  })

  it('omits footnoteCount when there are no footnotes', () => {
    const chapter: Chapter = { ...GENESIS_1, footnotes: [] }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('footnoteCount')
  })

  it('includes headingCount when headings exist', () => {
    const chapter: Chapter = { ...GENESIS_1, headings: [{ beforeVerse: 1, text: 'The Creation' }] }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('headingCount: 1')
  })

  it('omits headingCount when there are no headings', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('headingCount')
  })

  it('includes hasPoetry: true when poetry verses exist', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [{ number: 1, text: 'The Lord is my shepherd;\nI have what I need.', poetry: true, paragraphIndex: 0 }],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('hasPoetry: true')
  })

  it('omits hasPoetry when no poetry verses', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('hasPoetry')
  })

  it('includes hasWordsOfJesus: true when woj verses exist', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [{ number: 1, text: 'I am the way.', wordsOfJesus: true, paragraphIndex: 0 }],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).toContain('hasWordsOfJesus: true')
  })

  it('omits hasWordsOfJesus when no woj verses', () => {
    const md = render(GENESIS_1, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('hasWordsOfJesus')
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

  it('renders poetry verses as blockquotes with intro line inline', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [
        { number: 1, text: 'The Lord is my shepherd;\nI have what I need.', poetry: true, paragraphIndex: 0 },
        { number: 2, text: 'He lets me lie down in green pastures.', paragraphIndex: 1 },
      ],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    // Verse number and first line are inline; subsequent lines are blockquoted
    expect(md).toContain('<sup>1</sup> The Lord is my shepherd;\n> I have what I need.')
    // Prose verse should not be blockquoted
    expect(md).toContain('<sup>2</sup> He lets me lie down')
    expect(md).not.toMatch(/^> <sup>2<\/sup>/m)
  })

  it('keeps verse number inline when poetry follows prose in same paragraph group', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [
        { number: 22, text: 'And brought her to the man.', paragraphIndex: 0 },
        { number: 23, text: 'And the man said:\nBone of my bone.\nFlesh of my flesh.', poetry: true, poetryIntro: true, paragraphIndex: 0 },
      ],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    // Prose v22 and poetry intro v23 are space-joined on the same line
    expect(md).toContain('And brought her to the man. <sup>23</sup> And the man said:')
    // Poetry lines follow as blockquotes on new lines
    expect(md).toContain('And the man said:\n> Bone of my bone.\n> Flesh of my flesh.')
  })

  it('omits footnotes when includeFootnotes is false', () => {
    const config: Config = { ...BASE_CONFIG, includeFootnotes: false }
    const md = render(GENESIS_1, config, getBook('Genesis')!)
    expect(md).not.toContain('[^1]')
    expect(md).not.toContain('footnoteCount')
  })

  it('renders crossRefs section when includeCrossRefs is true', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      crossRefs: [
        { id: 'cen-CSB-57A', label: 'A', refs: 'Matthew 10:16, 2 Corinthians 11:3' },
        { id: 'cen-CSB-59B', label: 'B', refs: 'Genesis 2:17' },
      ],
    }
    const config: Config = { ...BASE_CONFIG, includeCrossRefs: true }
    const md = render(chapter, config, getBook('Genesis')!)
    expect(md).toContain('[^A]: Matthew 10:16, 2 Corinthians 11:3')
    expect(md).toContain('[^B]: Genesis 2:17')
    expect(md).toContain('crossRefCount: 2')
  })

  it('omits crossRefs section when includeCrossRefs is false', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      crossRefs: [
        { id: 'cen-CSB-57A', label: 'A', refs: 'Matthew 10:16' },
      ],
    }
    const md = render(chapter, BASE_CONFIG, getBook('Genesis')!)
    expect(md).not.toContain('[^A]:')
    expect(md).not.toContain('crossRefCount')
  })

  it('preserves crossref [^A] markers in verse text when footnotes are also present', () => {
    const chapter: Chapter = {
      ...GENESIS_1,
      verses: [
        { number: 1, text: 'In the beginning[^fen-CSB-1a] God[^A] created.', paragraphIndex: 0 },
      ],
      footnotes: [{ id: 'fen-CSB-1a', text: 'Or In a beginning' }],
      crossRefs: [{ id: 'cen-CSB-57A', label: 'A', refs: 'John 1:1' }],
    }
    const config: Config = { ...BASE_CONFIG, includeCrossRefs: true }
    const md = render(chapter, config, getBook('Genesis')!)
    // Footnote renumbered to [^1], crossref letter preserved
    expect(md).toContain('[^1]')
    expect(md).toContain('[^A]')
    expect(md).toContain('[^1]: Or In a beginning')
    expect(md).toContain('[^A]: John 1:1')
  })
})
