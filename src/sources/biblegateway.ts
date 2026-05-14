import * as cheerio from 'cheerio'
import type { Chapter, Verse, Footnote, CrossRef, SectionHeading, Source } from './types.js'

const BASE_URL = 'https://www.biblegateway.com/passage/'

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} fetching ${url}`)
    ;(err as any).status = res.status
    throw err
  }
  return res.text()
}

export class BibleGatewaySource implements Source {
  private opts: { includeFootnotes: boolean; includeCrossRefs: boolean }

  constructor(opts: { includeFootnotes?: boolean; includeCrossRefs?: boolean } = {}) {
    this.opts = {
      includeFootnotes: opts.includeFootnotes ?? true,
      includeCrossRefs: opts.includeCrossRefs ?? false,
    }
  }

  async fetchChapter(book: string, chapter: number, version: string): Promise<Chapter> {
    const search = encodeURIComponent(`${book} ${chapter}`)
    const url = `${BASE_URL}?search=${search}&version=${version}&interface=print`
    const html = await fetchHtml(url)
    return parseChapter(html, book, chapter, version, this.opts)
  }
}

/**
 * Extract text from a verse span, converting inline footnote <sup> elements
 * to [^id] markers and optionally keeping crossref (A) markers.
 */
function extractVerseText(
  $el: cheerio.Cheerio<any>,
  $: cheerio.CheerioAPI,
  opts: { includeFootnotes: boolean; includeCrossRefs: boolean } = { includeFootnotes: true, includeCrossRefs: false },
): string {
  // Clone so we don't mutate the tree
  const $clone = $el.clone()

  if (opts.includeCrossRefs) {
    // Replace crossref superscripts with [^label] markers
    $clone.find('sup.crossreference').each((_, sup) => {
      const $sup = $(sup)
      const label = $sup.find('a').text().trim()
      if (label) {
        $sup.replaceWith(`[^${label}]`)
      } else {
        $sup.remove()
      }
    })
  } else {
    // Remove cross-reference superscripts entirely
    $clone.find('.crossreference').remove()
  }

  if (opts.includeFootnotes) {
    // Replace footnote superscripts with [^id] markers
    $clone.find('sup.footnote').each((_, sup) => {
      const fn = $(sup).attr('data-fn') ?? ''
      const id = fn.replace(/^#/, '')
      if (id) {
        $(sup).replaceWith(`[^${id}]`)
      } else {
        $(sup).remove()
      }
    })
  } else {
    $clone.find('sup.footnote').remove()
  }

  // Remove verse/chapter number elements
  $clone.find('.versenum, .chapternum').remove()

  // Replace <br> with newline sentinel before extracting text
  $clone.find('br').replaceWith('\n')

  // Split on newlines, trim each line, drop empty lines, rejoin
  return $clone.text().split('\n').map(l => l.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n')
}

export function parseChapter(
  html: string,
  book: string,
  chapter: number,
  version: string,
  opts: { includeFootnotes?: boolean; includeCrossRefs?: boolean } = {},
): Chapter {
  const includeFootnotes = opts.includeFootnotes ?? true
  const includeCrossRefs = opts.includeCrossRefs ?? false
  const $ = cheerio.load(html)
  const verses: Verse[] = []
  const footnotes: Footnote[] = []
  const crossRefs: CrossRef[] = []
  const headings: SectionHeading[] = []

  const passageText = $('.passage-text')

  // Collect footnotes from the footnotes list
  // Structure: <li id="fen-WEB-1a"><a ...>1:1</a> <span class='footnote-text'>text</span></li>
  if (includeFootnotes) {
    passageText.find('.footnotes li[id]').each((_, el) => {
      const $el = $(el)
      const id = $el.attr('id') ?? ''
      if (!id) return
      const text = $el.find('.footnote-text').text().trim().replace(/\s+/g, ' ')
      if (text) {
        footnotes.push({ id, text })
      }
    })
  }

  // Collect crossrefs from the crossrefs list
  // Structure: <li id="cen-CSB-57A"><a ...>3:1</a> : <a class="crossref-link" data-bibleref="...">Mt 10:16</a></li>
  if (includeCrossRefs) {
    passageText.find('.crossrefs li[id]').each((_, el) => {
      const $el = $(el)
      const id = $el.attr('id') ?? ''
      if (!id) return
      // Label is the trailing alpha suffix of the id (e.g. "AA" from "cen-CSB-57AA")
      const label = id.replace(/^.*-\d+/, '').toUpperCase()
      // Full refs from data-bibleref attribute on the crossref-link
      const refs = $el.find('a.crossref-link').attr('data-bibleref') ?? $el.find('a.crossref-link').text().trim()
      if (refs) {
        crossRefs.push({ id, label, refs })
      }
    })
  }

  const verseOpts = { includeFootnotes, includeCrossRefs }

  // Collect section headings (h3/h4 before verse paragraphs)
  // We'll determine which verse they precede by looking at the next verse span.
  // Two patterns:
  //   (a) Normal: <h4>Heading text</h4><p><span id="..." class="text ...">
  //   (b) Speaker labels (Song of Solomon): <h4 class="speaker"><span id="..." class="text ...">Speaker</span></h4>
  //       followed by <div class="poetry"><p>... — the verse span is inside the <h4> itself.
  passageText.find('h3, h4').each((_, el) => {
    const $el = $(el)
    const headingText = $el.text().trim()
    if (!headingText) return

    // Case (b): verse span with id is inside the heading itself
    const $innerSpan = $el.find('span[id]').filter((_, s) => {
      return /\btext\s+\S+-\d+-\d+\b/.test($(s).attr('class') ?? '')
    }).first()
    if ($innerSpan.length > 0) {
      const cls = $innerSpan.attr('class') ?? ''
      const m = cls.match(/\btext\s+\S+-\d+-(\d+)\b/)
      if (m) {
        headings.push({ beforeVerse: parseInt(m[1], 10), text: headingText })
      }
      return
    }

    // Case (a): find the first verse span in the next sibling paragraph or div>p
    const $nextSibling = $el.nextAll('p, div').first()
    const $firstSpan = $nextSibling.find('span[class]').filter((_, s) => {
      return /\btext\s+\S+-\d+-\d+\b/.test($(s).attr('class') ?? '')
    }).first()
    const cls = $firstSpan.attr('class') ?? ''
    const m = cls.match(/\btext\s+\S+-\d+-(\d+)\b/)
    if (m) {
      headings.push({ beforeVerse: parseInt(m[1], 10), text: headingText })
    }
  })

  // Walk paragraphs and table rows, extracting verses in document order.
  // BibleGateway renders some content (e.g. genealogy lists in Ezra 2) as <table><tr> rows
  // rather than <p> elements; both use the same verse span structure inside.
  let paragraphIndex = 0
  passageText.find('p, tr').each((_, p) => {
    const $p = $(p)
    let foundVerseInParagraph = false

    // Each verse is a span like <span class="text Gen-1-1"> or <span class="text Gen-1-1 first-verse">
    $p.find('span[class]').each((_, el) => {
      const $el = $(el)
      const cls = $el.attr('class') ?? ''
      const m = cls.match(/\btext\s+\S+-\d+-(\d+)\b/)
      if (!m) return

      const verseNum = parseInt(m[1], 10)
      if (isNaN(verseNum)) return

      const text = extractVerseText($el, $, verseOpts)
      if (!text) return

      // If this verse already exists, append continuation text
      // Use em space for table-cell continuations (e.g. Ezra 2 name + count columns),
      // newline for all other continuations (poetry, multi-paragraph verses).
      const existing = verses.find(v => v.number === verseNum)
      if (existing) {
        const sep = $el.closest('td').length > 0 ? '\u2003' : '\n'
        existing.text = existing.text + sep + text
        // If this continuation span is inside a poetry block, mark the verse as poetry.
        // If it wasn't already poetry, the first line is a prose intro.
        if ($el.closest('div.poetry').length > 0) {
          if (!existing.poetry) {
            existing.poetryIntro = true
          }
          existing.poetry = true
        }
        foundVerseInParagraph = true
        return
      }

      // Check for words of Jesus
      const wordsOfJesus = $el.find('span.woj').length > 0

      // Check if this verse is inside a poetry block
      const poetry = $el.closest('div.poetry').length > 0

      verses.push({
        number: verseNum,
        text,
        paragraphIndex,
        ...(wordsOfJesus ? { wordsOfJesus: true } : {}),
        ...(poetry ? { poetry: true } : {}),
      })
      foundVerseInParagraph = true
    })

    if (foundVerseInParagraph) {
      paragraphIndex++
    }
  })

  verses.sort((a, b) => a.number - b.number)

  return { book, chapter, version, verses, footnotes, crossRefs, headings }
}
