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

  it('sets poetry:true on verses inside div.poetry', () => {
    const html = `
      <div class="passage-text">
        <div class="poetry">
          <p class="line">
            <span id="en-CSB-1" class="text Ps-1-1">
              <sup class="versenum">1 </sup>Blessed is the man<br/>who walks not in counsel of the wicked.
            </span>
          </p>
        </div>
        <p>
          <span id="en-CSB-2" class="text Ps-1-2">
            <sup class="versenum">2 </sup>But his delight is in the law of the Lord.
          </span>
        </p>
      </div>
    `
    const chapter = parseChapter(html, 'Ps', 1, 'CSB')
    const v1 = chapter.verses.find(v => v.number === 1)
    const v2 = chapter.verses.find(v => v.number === 2)
    expect(v1?.poetry).toBe(true)
    expect(v2?.poetry).toBeUndefined()
  })

  it('preserves <br> as newline within poetry verse text', () => {
    const html = `
      <div class="passage-text">
        <div class="poetry">
          <p class="line">
            <span id="en-CSB-1" class="text Ps-1-1">
              <sup class="versenum">1 </sup>The Lord is my shepherd;<br/>I have what I need.
            </span>
          </p>
        </div>
      </div>
    `
     const chapter = parseChapter(html, 'Ps', 1, 'CSB')
    const v1 = chapter.verses.find(v => v.number === 1)
    expect(v1!.text).toBe('The Lord is my shepherd;\nI have what I need.')
  })

  it('parses crossRefs when includeCrossRefs is true', () => {
    const html = `
      <div class="passage-text">
        <p>
          <span id="en-CSB-57" class="text Gen-3-1">
            <sup class="versenum">1 </sup>
            Now the serpent
            <sup class='crossreference' data-cr='#cen-CSB-57A'><a href="#cen-CSB-57A">A</a></sup>
            was the most cunning
          </span>
        </p>
        <div class="crossrefs hidden">
          <h4>Cross references</h4>
          <ol>
            <li id="cen-CSB-57A">
              <a href="#en-CSB-57">3:1</a> :
              <a class="crossref-link" data-bibleref="Matthew 10:16, 2 Corinthians 11:3">Mt 10:16; 2Co 11:3</a>
            </li>
          </ol>
        </div>
      </div>
    `
    const chapter = parseChapter(html, 'Genesis', 3, 'CSB', { includeCrossRefs: true })
    expect(chapter.crossRefs).toHaveLength(1)
    expect(chapter.crossRefs[0].label).toBe('A')
    expect(chapter.crossRefs[0].refs).toBe('Matthew 10:16, 2 Corinthians 11:3')
    // Inline marker present in verse text
    const v1 = chapter.verses.find(v => v.number === 1)
    expect(v1!.text).toContain('[^A]')
  })

  it('strips crossRef markers when includeCrossRefs is false', () => {
    const html = `
      <div class="passage-text">
        <p>
          <span id="en-CSB-57" class="text Gen-3-1">
            <sup class="versenum">1 </sup>
            Now the serpent
            <sup class='crossreference' data-cr='#cen-CSB-57A'><a href="#cen-CSB-57A">A</a></sup>
            was the most cunning
          </span>
        </p>
      </div>
    `
    const chapter = parseChapter(html, 'Genesis', 3, 'CSB', { includeCrossRefs: false })
    expect(chapter.crossRefs).toHaveLength(0)
    const v1 = chapter.verses.find(v => v.number === 1)
    expect(v1!.text).not.toContain('[^A]')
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

describe('parseChapter table support', () => {
  it('parses verses inside <table><tr> rows (e.g. Ezra 2 genealogy lists)', () => {
    const html = `
      <div class="passage-text">
        <p>
          <span id="en-CSB-1" class="text Ezra-2-1">
            <sup class="versenum">1 </sup>These are the returning exiles.
          </span>
        </p>
        <table>
          <tr>
            <td><span id="en-CSB-2" class="text Ezra-2-3"><sup class="versenum">3 </sup>Parosh's descendants</span></td>
            <td><span class="text Ezra-2-3">2,172</span></td>
          </tr>
          <tr>
            <td><span id="en-CSB-3" class="text Ezra-2-4"><sup class="versenum">4 </sup>Shephatiah's descendants</span></td>
            <td><span class="text Ezra-2-4">372</span></td>
          </tr>
        </table>
      </div>
    `
    const chapter = parseChapter(html, 'Ezra', 2, 'CSB')
    expect(chapter.verses).toHaveLength(3)
    const v1 = chapter.verses.find(v => v.number === 1)
    const v3 = chapter.verses.find(v => v.number === 3)
    const v4 = chapter.verses.find(v => v.number === 4)
    expect(v1!.text).toContain('returning exiles')
    expect(v3!.text).toBe("Parosh's descendants\u2003" + "2,172")
    expect(v4!.text).toBe("Shephatiah's descendants\u2003" + "372")
  })
})
