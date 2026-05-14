import * as cheerio from 'cheerio'
import type { Chapter, Verse, Footnote, SectionHeading, Source } from './types'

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

function parseChapter(html: string, book: string, chapter: number, version: string): Chapter {
  const $ = cheerio.load(html)
  const verses: Verse[] = []
  const footnotes: Footnote[] = []
  const headings: SectionHeading[] = []

  const passageText = $('.passage-text')

  // Collect section headings
  passageText.find('h3, h4').each((_, el) => {
    const headingText = $(el).text().trim()
    if (!headingText) return
    const nextVerseEl = $(el).nextAll('[class*="text"]').first()
    const verseNumEl = nextVerseEl.find('.versenum, .chapternum').first()
    const verseNum = parseInt(verseNumEl.text().trim(), 10)
    if (!isNaN(verseNum)) {
      headings.push({ beforeVerse: verseNum, text: headingText })
    }
  })

  // Collect footnotes
  $('.footnotes .footnote-text, .footnotes p').each((_, el) => {
    const text = $(el).text().trim().replace(/\s+/g, ' ')
    const normalizedId = `ref_${footnotes.length + 1}`
    if (text) {
      footnotes.push({ id: normalizedId, text })
    }
  })

  // Extract verses using span.text elements (e.g. class="text Gen-1-1")
  passageText.find('span[class*=" text "], span[class^="text "]').each((_, el) => {
    const $el = $(el)
    const cls = $el.attr('class') ?? ''
    // Match pattern like "text Gen-1-1" or "text John-3-16"
    const match = cls.match(/\btext\s+\S+-\d+-(\d+)\b/)
    if (!match) return
    const verseNum = parseInt(match[1], 10)
    if (isNaN(verseNum)) return
    $el.find('.crossreference, .footnote').remove()
    // Remove verse/chapter number from text
    $el.find('.versenum, .chapternum').remove()
    const text = $el.text().trim().replace(/\s+/g, ' ')
    if (text && !verses.find(v => v.number === verseNum)) {
      verses.push({ number: verseNum, text })
    }
  })
  verses.sort((a, b) => a.number - b.number)

  return { book, chapter, version, verses, footnotes, headings }
}
