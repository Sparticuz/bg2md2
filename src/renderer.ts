import type { Chapter, SectionHeading } from './sources/types'
import type { Config } from './config'
import type { BookMeta } from './canon'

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

function buildBody(chapter: Chapter, config: Config): string {
  const lines: string[] = []
  lines.push(`**${chapter.chapter}**`)
  lines.push('')

  const headingMap = new Map<number, SectionHeading>(
    (chapter.headings ?? []).map(h => [h.beforeVerse, h])
  )

  for (const verse of chapter.verses) {
    if (config.includeHeaders && headingMap.has(verse.number)) {
      lines.push(`#### ${headingMap.get(verse.number)!.text}`)
      lines.push('')
    }

    let text = verse.text
    if (config.boldWordsOfJesus && verse.wordsOfJesus) {
      text = `**${text}**`
    }
    lines.push(`<sup>${verse.number}</sup> ${text}`)
  }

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

function buildFootnotes(chapter: Chapter): string {
  if (chapter.footnotes.length === 0) return ''
  return chapter.footnotes.map(f => `[^${f.id}]: ${f.text}`).join('\n')
}

export function render(chapter: Chapter, config: Config, book: BookMeta): string {
  const parts: string[] = []

  parts.push(buildFrontmatter(chapter, config, book))
  parts.push('')
  parts.push(buildTitleBlock(book))
  parts.push('')
  parts.push(buildBody(chapter, config))
  parts.push('')
  parts.push('---')
  parts.push('')

  const navLinks = buildNavLinks(chapter, config, book)
  if (navLinks) {
    parts.push(navLinks)
    parts.push('')
  }

  const footnotes = buildFootnotes(chapter)
  if (footnotes) {
    parts.push(footnotes)
  }

  return parts.join('\n')
}
