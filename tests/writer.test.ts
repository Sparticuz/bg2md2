import { describe, it, expect } from 'vitest'
import { resolvePath } from '../src/writer'
import type { Config } from '../src/config'

const BASE_CONFIG: Config = {
  version: 'CSB',
  source: 'biblegateway',
  outputDir: './Scripture',
  pathPattern: '{version}/{book}/{book} {chapter}',
  wikilinks: true,
  boldWordsOfJesus: false,
  includeHeaders: false,
  requestDelayMs: 500,
}

describe('resolvePath', () => {
  it('produces correct path for Genesis 1', () => {
    const path = resolvePath('Genesis', 1, BASE_CONFIG)
    expect(path).toBe('./Scripture/CSB/Genesis/Genesis 1.md')
  })

  it('produces correct path for Revelation 22', () => {
    const path = resolvePath('Revelation', 22, BASE_CONFIG)
    expect(path).toBe('./Scripture/CSB/Revelation/Revelation 22.md')
  })

  it('supports {chapterPadded}', () => {
    const config = { ...BASE_CONFIG, pathPattern: '{version}/{book}/{chapterPadded}' }
    const path = resolvePath('Psalms', 3, config)
    expect(path).toBe('./Scripture/CSB/Psalms/003.md')
  })

  it('respects custom outputDir', () => {
    const config = { ...BASE_CONFIG, outputDir: '/vault/Bible' }
    const path = resolvePath('John', 3, config)
    expect(path).toBe('/vault/Bible/CSB/John/John 3.md')
  })
})
