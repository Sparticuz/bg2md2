import * as cheerio from 'cheerio'
import type { Chapter, Verse, Footnote, SectionHeading, Source } from './types.js'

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
  async fetchChapter(book: string, chapter: number, version: string): Promise<Chapter> {
    const search = encodeURIComponent(`${book} ${chapter}`)
    const url = `${BASE_URL}?search=${search}&version=${version}&interface=print`
    const html = await fetchHtml(url)
    return parseChapter(html, book, chapter, version)
  }
}

/**
 * Extract text from a verse span, converting inline footnote <sup> elements
 * to [^id] markers and stripping everything else (crossrefs, verse nums).
 */
function extractVerseText($el: cheerio.Cheerio<any>, $: cheerio.CheerioAPI): string {
  // Clone so we don't mutate the tree
  const $clone = $el.clone()

  // Remove cross-reference superscripts entirely
  $clone.find('.crossreference').remove()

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

  // Remove verse/chapter number elements
  $clone.find('.versenum, .chapternum').remove()

  return $clone.text().trim().replace(/\s+/g, ' ')
}

export function parseChapter(html: string, book: string, chapter: number, version: string): Chapter {
  const $ = cheerio.load(html)
  const verses: Verse[] = []
  const footnotes: Footnote[] = []
  const headings: SectionHeading[] = []

  const passageText = $('.passage-text')

  // Collect footnotes from the footnotes list
  // Structure: <li id="fen-WEB-1a"><a ...>1:1</a> <span class='footnote-text'>text</span></li>
  passageText.find('.footnotes li[id]').each((_, el) => {
    const $el = $(el)
    const id = $el.attr('id') ?? ''
    if (!id) return
    const text = $el.find('.footnote-text').text().trim().replace(/\s+/g, ' ')
    if (text) {
      footnotes.push({ id, text })
    }
  })

  // Collect section headings (h3/h4 before verse paragraphs)
  // We'll determine which verse they precede by looking at the next verse span
  passageText.find('h3, h4').each((_, el) => {
    const $el = $(el)
    const headingText = $el.text().trim()
    if (!headingText) return
    // Find the first verse span in the next sibling paragraph
    const $nextP = $el.nextAll('p').first()
    const $firstSpan = $nextP.find('span[class]').filter((_, s) => {
      return /\btext\s+\S+-\d+-\d+\b/.test($(s).attr('class') ?? '')
    }).first()
    const cls = $firstSpan.attr('class') ?? ''
    const m = cls.match(/\btext\s+\S+-\d+-(\d+)\b/)
    if (m) {
      headings.push({ beforeVerse: parseInt(m[1], 10), text: headingText })
    }
  })

  // Walk paragraphs and extract verses, preserving paragraph grouping
  let paragraphIndex = 0
  passageText.find('p').each((_, p) => {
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

      const text = extractVerseText($el, $)
      if (!text) return

      // If this verse already exists, append continuation text as a new line
      // (e.g. Ruth 4:18-22 genealogy list where each line is a separate <p>/<span>)
      const existing = verses.find(v => v.number === verseNum)
      if (existing) {
        existing.text = existing.text + '\n' + text
        foundVerseInParagraph = true
        return
      }

      // Check for words of Jesus
      const wordsOfJesus = $el.find('span.woj').length > 0

      verses.push({
        number: verseNum,
        text,
        paragraphIndex,
        ...(wordsOfJesus ? { wordsOfJesus: true } : {}),
      })
      foundVerseInParagraph = true
    })

    if (foundVerseInParagraph) {
      paragraphIndex++
    }
  })

  verses.sort((a, b) => a.number - b.number)

  return { book, chapter, version, verses, footnotes, headings }
}
