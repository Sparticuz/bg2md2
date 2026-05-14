import type { Chapter, SectionHeading } from './sources/types.js'
import type { Config } from './config.js'
import type { BookMeta } from './canon.js'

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

  lines.push('---')
  return lines.join('\n')
}

function buildTitleBlock(book: BookMeta): string {
  return book.titleLines
    .map((line, i) => (i === book.titleLines.length - 1 ? `# ${line}` : `### ${line}`))
    .join('\n')
}

function buildBody(chapter: Chapter, config: Config, fnMap: Map<string, number>): string {
  const lines: string[] = []
  lines.push(`**${chapter.chapter}**`)
  lines.push('')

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

    // Render all verses in the paragraph as a single inline block
    const parts: string[] = []
    for (const verse of group) {
      let text = verse.text
      // Rewrite footnote refs to sequential numbers
      text = text.replace(/\[\^([\w-]+)\]/g, (_, id) => {
        const n = fnMap.get(id)
        return n !== undefined ? `[^${n}]` : ''
      })
      if (config.boldWordsOfJesus && verse.wordsOfJesus) {
        text = `**${text}**`
      }
      parts.push(`<sup>${verse.number}</sup> ${text}`)
    }
    lines.push(parts.join(' '))
    lines.push('')
  }

  // Remove trailing blank line before we return
  while (lines.at(-1) === '') lines.pop()

  return lines.join('\n')
}

function buildNavLinks(chapter: Chapter, config: Config, book: BookMeta): string {
  const parts: string[] = []

  if (chapter.chapter > 1) {
    const link = buildNavWikilink(chapter.version, chapter.book, chapter.chapter - 1)
    parts.push(`${link.replace(']]', '|← Previous]]')}`)
  }
  if (chapter.chapter < book.chapters) {
    const link = buildNavWikilink(chapter.version, chapter.book, chapter.chapter + 1)
    parts.push(`${link.replace(']]', '|Next →]]')}`)
  }

  return parts.join('  \n')
}

function buildFootnotes(chapter: Chapter, fnMap: Map<string, number>): string {
  if (chapter.footnotes.length === 0) return ''
  return chapter.footnotes.map(f => `[^${fnMap.get(f.id)}]: ${f.text}`).join('\n')
}

export function render(chapter: Chapter, config: Config, book: BookMeta): string {
  // Build sequential footnote id mapping: original id → 1, 2, 3...
  const fnMap = new Map<string, number>(
    chapter.footnotes.map((f, i) => [f.id, i + 1])
  )

  const parts: string[] = []

  parts.push(buildFrontmatter(chapter, config, book))
  parts.push('')
  parts.push(buildTitleBlock(book))
  parts.push('')
  parts.push(buildBody(chapter, config, fnMap))
  parts.push('')
  parts.push('---')
  parts.push('')

  const navLinks = buildNavLinks(chapter, config, book)
  if (navLinks) {
    parts.push(navLinks)
    parts.push('')
  }

  const footnotes = buildFootnotes(chapter, fnMap)
  if (footnotes) {
    parts.push(footnotes)
  }

  return parts.join('\n')
}
