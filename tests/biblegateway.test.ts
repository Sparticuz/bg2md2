import { describe, it, expect } from 'vitest'
import { BibleGatewaySource } from '../src/sources/biblegateway'

describe.skip('BibleGatewaySource (live, skip in CI)', () => {
  it('fetches Genesis 1 and returns structured chapter', async () => {
    const source = new BibleGatewaySource()
    const chapter = await source.fetchChapter('Genesis', 1, 'WEB')

    expect(chapter.book).toBe('Genesis')
    expect(chapter.chapter).toBe(1)
    expect(chapter.version).toBe('WEB')
    expect(chapter.verses.length).toBeGreaterThan(0)
    expect(chapter.verses[0].number).toBe(1)
    expect(chapter.verses[0].text.length).toBeGreaterThan(10)
    // verse text should not contain raw HTML tags (except sup)
    expect(chapter.verses[0].text).not.toMatch(/<(span|div|p)[^>]*>/)
    expect(chapter.footnotes).toBeDefined()
  }, 15000)
})
