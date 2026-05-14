import { describe, it, expect } from 'vitest'
import { BibleGatewaySource, parseChapter } from '../src/sources/biblegateway.js'

describe('parseChapter (unit)', () => {
  it('appends continuation spans to the same verse', () => {
    // Minimal fixture mimicking Ruth 4:18-19 structure:
    // verse 18 has an id span (heading context) then a plain continuation span
    // verse 19 has an id span then a continuation span in a separate <p>
    const html = `
      <div class="passage-text">
        <p class="first-line-none">
          <span id="en-CSB-1" class="text TestBook-1-18">
            <sup class="versenum">18 </sup>Now these are the records of Perez:
          </span>
        </p>
        <div class="list left-1">
          <p class="hang-1">
            <span class="text TestBook-1-18">Perez fathered Hezron,</span>
          </p>
          <p class="hang-1 top-none">
            <span id="en-CSB-2" class="text TestBook-1-19">
              <sup class="versenum">19 </sup>Hezron fathered Ram,
            </span>
          </p>
          <p class="hang-1 top-none">
            <span class="text TestBook-1-19">Ram fathered Amminadab,</span>
          </p>
        </div>
      </div>
    `
    const chapter = parseChapter(html, 'TestBook', 1, 'CSB')

    const v18 = chapter.verses.find(v => v.number === 18)
    const v19 = chapter.verses.find(v => v.number === 19)

    expect(v18).toBeDefined()
    expect(v19).toBeDefined()

    // Continuation lines must be newline-separated, not space-joined
    expect(v18!.text).toBe('Now these are the records of Perez:\nPerez fathered Hezron,')
    expect(v19!.text).toBe('Hezron fathered Ram,\nRam fathered Amminadab,')
  })

  it('handles verse 4 dialogue continuation (same paragraph, second span)', () => {
    const html = `
      <div class="passage-text">
        <p>
          <span id="en-CSB-1" class="text TestBook-1-4">
            <sup class="versenum">4 </sup>Buy it in the presence of witnesses. If you want to redeem it, do it.
          </span>
        </p>
        <p>
          <span class="text TestBook-1-4">"I want to redeem it," he answered.</span>
        </p>
      </div>
    `
    const chapter = parseChapter(html, 'TestBook', 1, 'CSB')
    const v4 = chapter.verses.find(v => v.number === 4)
    expect(v4).toBeDefined()
    expect(v4!.text).toContain('Buy it in the presence')
    expect(v4!.text).toContain('"I want to redeem it,"')
  })
})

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
