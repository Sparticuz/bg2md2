import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Config } from './config.js'

export function resolvePath(book: string, chapter: number, config: Config): string {
  const chapterPadded = String(chapter).padStart(3, '0')
  const segment = config.pathPattern
    .replace(/{version}/g, config.version)
    .replace(/{book}/g, book)
    .replace(/{chapter}/g, String(chapter))
    .replace(/{chapterPadded}/g, chapterPadded)
  const base = config.outputDir.endsWith('/') ? config.outputDir : config.outputDir + '/'
  const joined = join(base, segment) + '.md'
  // Preserve leading './' if outputDir starts with './'
  if (config.outputDir.startsWith('./') && !joined.startsWith('./')) {
    return './' + joined
  }
  return joined
}

export async function writeChapter(filePath: string, markdown: string): Promise<void> {
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, markdown, 'utf-8')
}

export async function writeToc(filePath: string, content: string): Promise<void> {
  mkdirSync(dirname(filePath), { recursive: true })
  writeFileSync(filePath, content, 'utf-8')
}
