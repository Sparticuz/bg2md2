import type { Chapter, SectionHeading } from './sources/types.js'
import type { Config } from './config.js'
import type { BookMeta } from './canon.js'
import { buildCenteredTitle } from './render-utils.js'

function buildNavWikilink(version: string, book: string, chapter: number): string {
  return `[[${version}/${book}/${book} ${chapter}]]`
}

function buildFrontmatter(chapter: Chapter, config: Config, book: BookMeta): string {
  const lines: string[] = ['---']
  lines.push(`version: ${chapter.version}`)
  lines.push(`book: ${chapter.book}`)
  lines.push(`chapter: ${chapter.chapter}`)
  lines.push(`testament: ${book.testament}`)
  lines.push(`bookNumber: ${book.number}`)
  lines.push(`totalChapters: ${book.chapters}`)

  if (chapter.chapter > 1) {
    lines.push(`prev: "${buildNavWikilink(chapter.version, chapter.book, chapter.chapter - 1)}"`)
  }
  if (chapter.chapter < book.chapters) {
    lines.push(`next: "${buildNavWikilink(chapter.version, chapter.book, chapter.chapter + 1)}"`)
  }

  lines.push(`toc: "[[${chapter.version}/${chapter.book}/${chapter.book}]]"`)

  // Stats
  const verseCount = chapter.verses.length
  const wordCount = chapter.verses.reduce((n, v) =>
    n + v.text.replace(/\[\^[^\]]+\]/g, '').trim().split(/\s+/).filter(Boolean).length, 0)
  lines.push(`verseCount: ${verseCount}`)
  lines.push(`wordCount: ${wordCount}`)
  if (config.includeFootnotes && chapter.footnotes.length > 0) lines.push(`footnoteCount: ${chapter.footnotes.length}`)
  if (config.includeCrossRefs && chapter.crossRefs.length > 0) lines.push(`crossRefCount: ${chapter.crossRefs.length}`)
  if (chapter.headings.length > 0) lines.push(`headingCount: ${chapter.headings.length}`)
  if (chapter.verses.some(v => v.poetry)) lines.push(`hasPoetry: true`)
  if (chapter.verses.some(v => v.wordsOfJesus)) lines.push(`hasWordsOfJesus: true`)

  lines.push('---')
  return lines.join('\n')
}


function buildBody(chapter: Chapter, config: Config, fnMap: Map<string, number>): string {
  const lines: string[] = []

  const headingMap = new Map<number, SectionHeading>(
    (chapter.headings ?? []).map(h => [h.beforeVerse, h])
  )

  // Group verses by paragraphIndex, preserving order
  const paragraphs: (typeof chapter.verses)[] = []
  for (const verse of chapter.verses) {
    const idx = verse.paragraphIndex ?? 0
    if (!paragraphs[idx]) paragraphs[idx] = []
    paragraphs[idx].push(verse)
  }

  for (const group of paragraphs) {
    if (!group) continue

    // Insert section headings before the first verse of this paragraph group
    if (config.includeHeaders && headingMap.has(group[0].number)) {
      lines.push(`#### ${headingMap.get(group[0].number)!.text}`)
      lines.push('')
    }

    // Render all verses in the paragraph.
    // Prose verses are joined inline; poetry verses are blockquoted (each line prefixed with "> ").
    const parts: string[] = []
    for (const verse of group) {
      let text = verse.text
      // Rewrite footnote refs to sequential numbers; leave crossref [^A] markers as-is
      text = text.replace(/\[\^([\w-]+)\]/g, (match, id) => {
        const n = fnMap.get(id)
        return n !== undefined ? `[^${n}]` : match
      })
      if (config.boldWordsOfJesus && verse.wordsOfJesus) {
        text = `**${text}**`
      }
      if (verse.poetry) {
        const poetryLines = text.split('\n')
        if (verse.poetryIntro) {
          // First line is a prose intro (e.g. "And the man said:"); poetry follows
          const intro = `<sup>${verse.number}</sup> ${poetryLines[0]}`
          const quoted = poetryLines.slice(1).map(l => `> ${l}`).join('\n')
          parts.push(quoted ? `${intro}\n${quoted}` : intro)
        } else {
          // All lines are poetry
          poetryLines[0] = `<sup>${verse.number}</sup> ${poetryLines[0]}`
          parts.push(poetryLines.map(l => `> ${l}`).join('\n'))
        }
      } else {
        parts.push(`<sup>${verse.number}</sup> ${text}`)
      }
    }
    // Join parts: poetry parts need a newline separator, prose uses a space
    let paragraph = ''
    for (let i = 0; i < parts.length; i++) {
      if (i === 0) {
        paragraph = parts[i]
      } else if (parts[i].startsWith('> ') || paragraph.endsWith('\n')) {
        paragraph += '\n' + parts[i]
      } else {
        paragraph += ' ' + parts[i]
      }
    }
    lines.push(paragraph)
    lines.push('')
  }

  // Remove trailing blank line before we return
  while (lines.at(-1) === '') lines.pop()

  return lines.join('\n')
}

function buildFootnotes(chapter: Chapter, fnMap: Map<string, number>): string {
  if (chapter.footnotes.length === 0) return ''
  return chapter.footnotes.map(f => `[^${fnMap.get(f.id)}]: ${f.text}`).join('\n')
}

function buildCrossRefs(chapter: Chapter): string {
  if (chapter.crossRefs.length === 0) return ''
  return chapter.crossRefs.map(cr => `[^${cr.label}]: ${cr.refs}`).join('\n')
}

export function render(chapter: Chapter, config: Config, book: BookMeta): string {
  // Build sequential footnote id mapping: original id → 1, 2, 3...
  const fnMap = new Map<string, number>(
    chapter.footnotes.map((f, i) => [f.id, i + 1])
  )

  const parts: string[] = []

  parts.push(buildFrontmatter(chapter, config, book))
  parts.push('')
  parts.push(buildCenteredTitle(book, chapter.chapter))
  parts.push('')
  parts.push(buildBody(chapter, config, fnMap))
  parts.push('')
  parts.push('---')
  parts.push('')

  const footnotes = config.includeFootnotes ? buildFootnotes(chapter, fnMap) : ''
  if (footnotes) {
    parts.push(footnotes)
    parts.push('')
  }

  const crossRefs = config.includeCrossRefs ? buildCrossRefs(chapter) : ''
  if (crossRefs) {
    parts.push(crossRefs)
  }

  // Strip any trailing blank lines added above
  while (parts.at(-1) === '') parts.pop()

  return parts.join('\n')
}
