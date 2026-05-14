import type { BookMeta } from './canon.js'

/**
 * Builds a centered HTML title block for a book.
 * If chapterNum is provided, appends "Chapter N" below the book name.
 */
export function buildCenteredTitle(book: BookMeta, chapterNum?: number): string {
  const bookName = book.titleLines[book.titleLines.length - 1]
  const subtitleLines = book.titleLines.slice(0, -1)
  const lines: string[] = ['<p align="center">']
  if (subtitleLines.length > 0) {
    lines.push(`<em>${subtitleLines.join('<br/>')}</em><br/>`)
  }
  if (chapterNum !== undefined) {
    lines.push(`<strong>${bookName}</strong><br/>`)
    lines.push(`Chapter ${chapterNum}`)
  } else {
    lines.push(`<strong>${bookName}</strong>`)
  }
  lines.push('</p>')
  return lines.join('\n')
}
