import { describe, it, expect } from 'vitest'
import { renderBookToc, renderBibleToc } from '../src/toc.js'
import { getBook } from '../src/canon.js'
import type { Chapter } from '../src/sources/types.js'

const GENESIS_CHAPTERS: Chapter[] = [
  {
    book: 'Genesis',
    chapter: 1,
    version: 'CSB',
    verses: [{ number: 1, text: 'In the beginning.', paragraphIndex: 0 }],
    footnotes: [],
    crossRefs: [],
    headings: [{ beforeVerse: 1, text: 'The Creation' }],
  },
  {
    book: 'Genesis',
    chapter: 2,
    version: 'CSB',
    verses: [{ number: 1, text: 'The heavens and the earth were completed.', paragraphIndex: 0 }],
    footnotes: [],
    crossRefs: [],
    headings: [
      { beforeVerse: 1, text: 'The Seventh Day' },
    ],
  },
]

describe('renderBookToc', () => {
  it('produces YAML frontmatter with version, book, and type=toc', () => {
    const md = renderBookToc('CSB', getBook('Genesis')!, GENESIS_CHAPTERS)
    expect(md).toContain('version: CSB')
    expect(md).toContain('book: Genesis')
    expect(md).toContain('type: toc')
  })

  it('renders centered HTML title block without chapter number', () => {
    const md = renderBookToc('CSB', getBook('Genesis')!, GENESIS_CHAPTERS)
    expect(md).toContain('<p align="center">')
    expect(md).toContain('<em>The First Book of Moses,<br/>Commonly Called</em><br/>')
    expect(md).toContain('<strong>Genesis</strong>')
    expect(md).not.toMatch(/^# Chapter 1/m)
  })

  it('includes a bible wikilink in frontmatter pointing to the Bible TOC', () => {
    const md = renderBookToc('CSB', getBook('Genesis')!, GENESIS_CHAPTERS)
    expect(md).toContain('bible: "[[CSB/Bible]]"')
  })

  it('renders a chapter wikilink for each fetched chapter', () => {
    const md = renderBookToc('CSB', getBook('Genesis')!, GENESIS_CHAPTERS)
    expect(md).toContain('[[CSB/Genesis/Genesis 1|Chapter 1]]')
    expect(md).toContain('[[CSB/Genesis/Genesis 2|Chapter 2]]')
  })

  it('renders section headings as indented sub-bullets under each chapter', () => {
    const md = renderBookToc('CSB', getBook('Genesis')!, GENESIS_CHAPTERS)
    expect(md).toContain('  - The Creation')
    expect(md).toContain('  - The Seventh Day')
  })

  it('omits sub-bullets for chapters with no headings', () => {
    const chapters: Chapter[] = [
      { ...GENESIS_CHAPTERS[0], headings: [] },
    ]
    const md = renderBookToc('CSB', getBook('Genesis')!, chapters)
    expect(md).toContain('[[CSB/Genesis/Genesis 1|Chapter 1]]')
    // No indented bullet follows
    const lines = md.split('\n')
    const chIdx = lines.findIndex(l => l.includes('[[CSB/Genesis/Genesis 1|Chapter 1]]'))
    expect(lines[chIdx + 1]).not.toMatch(/^\s+-/)
  })

  it('renders books with a single title line without an <em> subtitle', () => {
    const romans1: Chapter = {
      book: 'Romans',
      chapter: 1,
      version: 'CSB',
      verses: [],
      footnotes: [],
      crossRefs: [],
      headings: [],
    }
    const md = renderBookToc('CSB', getBook('Romans')!, [romans1])
    expect(md).toContain('<strong>Romans</strong>')
    expect(md).not.toContain('<em>')
  })
})

describe('renderBibleToc', () => {
  it('produces YAML frontmatter with version and type=toc', () => {
    const md = renderBibleToc('CSB')
    expect(md).toContain('version: CSB')
    expect(md).toContain('type: toc')
  })

  it('includes OT and NT section headers', () => {
    const md = renderBibleToc('CSB')
    expect(md).toContain('## Old Testament')
    expect(md).toContain('## New Testament')
  })

  it('links to the per-book TOC file for OT books', () => {
    const md = renderBibleToc('CSB')
    expect(md).toContain('[[CSB/Genesis/Genesis|Genesis]]')
    expect(md).toContain('[[CSB/Malachi/Malachi|Malachi]]')
  })

  it('links to the per-book TOC file for NT books', () => {
    const md = renderBibleToc('CSB')
    expect(md).toContain('[[CSB/Matthew/Matthew|Matthew]]')
    expect(md).toContain('[[CSB/Revelation/Revelation|Revelation]]')
  })

  it('OT books appear before NT section header', () => {
    const md = renderBibleToc('CSB')
    const otIdx = md.indexOf('[[CSB/Genesis/Genesis|Genesis]]')
    const ntHeader = md.indexOf('## New Testament')
    const ntIdx = md.indexOf('[[CSB/Matthew/Matthew|Matthew]]')
    expect(otIdx).toBeLessThan(ntHeader)
    expect(ntHeader).toBeLessThan(ntIdx)
  })
})
