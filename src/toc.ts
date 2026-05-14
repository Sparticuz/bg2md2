import type { Chapter } from './sources/types.js'
import type { BookMeta } from './canon.js'
import { getAllBooks } from './canon.js'
import { buildCenteredTitle } from './render-utils.js'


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

  // Link back to Bible TOC
  parts.push(`[[${version}/Bible|← ${version} Bible]]`)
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
  const parts: string[] = []

  // Frontmatter
  parts.push('---')
  parts.push(`version: ${version}`)
  parts.push('type: toc')
  parts.push('---')
  parts.push('')

  // Title
  parts.push(`# ${version}`)
  parts.push('')

  const allBooks = getAllBooks()
  const otBooks = allBooks.filter(b => b.testament === 'OT')
  const ntBooks = allBooks.filter(b => b.testament === 'NT')

  parts.push('## Old Testament')
  parts.push('')
  for (const book of otBooks) {
    parts.push(`- [[${version}/${book.name}/${book.name}|${book.name}]]`)
  }
  parts.push('')

  parts.push('## New Testament')
  parts.push('')
  for (const book of ntBooks) {
    parts.push(`- [[${version}/${book.name}/${book.name}|${book.name}]]`)
  }
  parts.push('')

  return parts.join('\n')
}
