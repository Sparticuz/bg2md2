import { getAllBooks, getBook } from './canon.js'
import { loadConfig, type CliOverrides } from './config.js'
import { render } from './renderer.js'
import { resolvePath, writeChapter } from './writer.js'
import { BibleGatewaySource } from './sources/biblegateway.js'
import type { Source } from './sources/types.js'

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function buildChapterList(config: ReturnType<typeof loadConfig>): Array<{ book: string; chapter: number }> {
  const allBooks = getAllBooks()
  const selectedBooks = config.books
    ? allBooks.filter(b => config.books!.includes(b.name))
    : allBooks

  const list: Array<{ book: string; chapter: number }> = []
  for (const book of selectedBooks) {
    for (let ch = 1; ch <= book.chapters; ch++) {
      list.push({ book: book.name, chapter: ch })
    }
  }
  return list
}

function getSource(config: ReturnType<typeof loadConfig>): Source {
  if (config.source === 'biblegateway') {
    return new BibleGatewaySource()
  }
  throw new Error(`Unknown source: "${config.source}". Only "biblegateway" is supported in v1.`)
}

async function fetchWithRetry(
  source: Source,
  book: string,
  chapter: number,
  version: string,
  baseDelay: number,
  maxRetries = 3
): Promise<Awaited<ReturnType<Source['fetchChapter']>>> {
  let lastErr: any
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await source.fetchChapter(book, chapter, version)
    } catch (err: any) {
      lastErr = err
      if (err.status === 429 && attempt < maxRetries) {
        const backoff = baseDelay * Math.pow(2, attempt)
        await sleep(backoff)
      } else {
        throw err
      }
    }
  }
  throw lastErr
}

export async function run(configPath: string, overrides: CliOverrides = {}, dryRun = false, verbose = false): Promise<void> {
  const config = loadConfig(configPath, overrides)
  const source = getSource(config)
  const chapters = buildChapterList(config)

  console.log(`Fetching ${chapters.length} chapters (${config.version}) from ${config.source}...`)
  if (dryRun) console.log('[dry-run] No files will be written.')

  let success = 0
  let skipped = 0

  for (let i = 0; i < chapters.length; i++) {
    const { book, chapter } = chapters[i]
    const bookMeta = getBook(book)!
    const filePath = resolvePath(book, chapter, config)

    if (verbose) {
      process.stdout.write(`[${i + 1}/${chapters.length}] ${book} ${chapter} → ${filePath}`)
    }

    try {
      const chapterData = await fetchWithRetry(source, book, chapter, config.version, config.requestDelayMs)
      const markdown = render(chapterData, config, bookMeta)

      if (!dryRun) {
        writeChapter(filePath, markdown)
      }

      if (verbose) process.stdout.write(' ✓\n')
      success++
    } catch (err: any) {
      if (verbose) process.stdout.write(` ✗\n`)
      console.error(`  Error fetching ${book} ${chapter}: ${err.message}`)
      skipped++
    }

    if (i < chapters.length - 1) {
      await sleep(config.requestDelayMs)
    }
  }

  console.log(`Done. ${success} chapters written, ${skipped} skipped.`)
}
