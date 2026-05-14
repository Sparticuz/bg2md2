import type { Chapter } from './sources/types.js'
import type { BookMeta } from './canon.js'
import { getAllBooks } from './canon.js'

function buildCenteredTitle(book: BookMeta): string {
  const bookName = book.titleLines[book.titleLines.length - 1]
  const subtitleLines = book.titleLines.slice(0, -1)
  const lines: string[] = ['<p align="center">']
  if (subtitleLines.length > 0) {
    lines.push(`<em>${subtitleLines.join('<br/>')}</em><br/>`)
  }
  lines.push(`<strong>${bookName}</strong>`)
  lines.push('</p>')
  return lines.join('\n')
}

export function renderBookToc(version: string, book: BookMeta, chapters: Chapter[]): string {
  const parts: string[] = []

  // Frontmatter
  parts.push('---')
  parts.push(`version: ${version}`)
  parts.push(`book: ${book.name}`)
  parts.push('type: toc')
  parts.push('---')
  parts.push('')

  // Title block
  parts.push(buildCenteredTitle(book))
  parts.push('')

  // TOC heading
  parts.push('## Table of Contents')
  parts.push('')

  // Chapter list
  for (const chapter of chapters) {
    parts.push(`- [[${version}/${book.name}/${book.name} ${chapter.chapter}|Chapter ${chapter.chapter}]]`)
    for (const heading of chapter.headings ?? []) {
      parts.push(`  - ${heading.text}`)
    }
  }

  return parts.join('\n') + '\n'
}

export function renderBibleToc(version: string): string {
  // placeholder — implemented in Task 3
  return ''
}
