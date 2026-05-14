import { describe, it, expect } from 'vitest'
import { resolvePath, writeToc } from '../src/writer.js'
import type { Config } from '../src/config.js'
import { existsSync, readFileSync, rmSync } from 'node:fs'

const BASE_CONFIG: Config = {
  version: 'CSB',
  source: 'biblegateway',
  outputDir: './Scripture',
  pathPattern: '{version}/{book}/{book} {chapter}',
  wikilinks: true,
  boldWordsOfJesus: false,
  includeHeaders: false,
  requestDelayMs: 500,
  includeFootnotes: false,
  includeCrossRefs: false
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

describe('writeToc', () => {
  it('writes content to the given path, creating directories', async () => {
    const path = '/tmp/bg2md-test-toc/CSB/Bible.md'
    rmSync('/tmp/bg2md-test-toc', { recursive: true, force: true })
    await writeToc(path, '# Bible')
    expect(existsSync(path)).toBe(true)
    expect(readFileSync(path, 'utf-8')).toBe('# Bible')
    rmSync('/tmp/bg2md-test-toc', { recursive: true, force: true })
  })
})
