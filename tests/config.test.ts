import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { writeFileSync, unlinkSync } from 'fs'
import { loadConfig, type Config } from '../src/config'

const TMP = '/tmp/bg2md-test-config.json'

afterEach(() => {
  try { unlinkSync(TMP) } catch {}
})

describe('loadConfig', () => {
  it('returns defaults when no file exists', () => {
    const config = loadConfig('/nonexistent/path.json')
    expect(config.version).toBe('CSB')
    expect(config.source).toBe('biblegateway')
    expect(config.outputDir).toBe('./Scripture')
    expect(config.pathPattern).toBe('{version}/{book}/{book} {chapter}')
    expect(config.wikilinks).toBe(true)
    expect(config.boldWordsOfJesus).toBe(false)
    expect(config.includeHeaders).toBe(false)
    expect(config.requestDelayMs).toBe(500)
    expect(config.books).toBeUndefined()
  })

  it('merges file values over defaults', () => {
    writeFileSync(TMP, JSON.stringify({ version: 'NIV', requestDelayMs: 1000 }))
    const config = loadConfig(TMP)
    expect(config.version).toBe('NIV')
    expect(config.requestDelayMs).toBe(1000)
    expect(config.wikilinks).toBe(true) // default preserved
  })

  it('applyOverrides merges CLI flags over file', () => {
    writeFileSync(TMP, JSON.stringify({ version: 'NIV' }))
    const config = loadConfig(TMP, { version: 'ESV', outputDir: './out' })
    expect(config.version).toBe('ESV')
    expect(config.outputDir).toBe('./out')
  })

  it('throws on invalid requestDelayMs', () => {
    writeFileSync(TMP, JSON.stringify({ requestDelayMs: -1 }))
    expect(() => loadConfig(TMP)).toThrow()
  })
})
