import { readFileSync, existsSync } from 'node:fs'

export interface Config {
  version: string
  source: string
  outputDir: string
  pathPattern: string
  wikilinks: boolean
  boldWordsOfJesus: boolean
  includeHeaders: boolean
  includeFootnotes: boolean
  includeCrossRefs: boolean
  requestDelayMs: number
  books?: string[]
}

export type CliOverrides = Partial<Pick<Config, 'version' | 'outputDir' | 'books'>>

const DEFAULTS: Config = {
  version: 'CSB',
  source: 'biblegateway',
  outputDir: './Scripture',
  pathPattern: '{version}/{book}/{book} {chapter}',
  wikilinks: true,
  boldWordsOfJesus: false,
  includeHeaders: false,
  includeFootnotes: true,
  includeCrossRefs: false,
  requestDelayMs: 500,
}

export function loadConfig(configPath: string, overrides: CliOverrides = {}): Config {
  let fileValues: Partial<Config> = {}

  if (existsSync(configPath)) {
    const raw = readFileSync(configPath, 'utf-8')
    fileValues = JSON.parse(raw) as Partial<Config>
  }

  const config: Config = { ...DEFAULTS, ...fileValues, ...overrides }

  if (config.requestDelayMs < 0) {
    throw new Error(`Invalid config: requestDelayMs must be >= 0, got ${config.requestDelayMs}`)
  }

  return config
}
