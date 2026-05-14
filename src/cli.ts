import { Command } from 'commander'
import { join } from 'node:path'
import { run } from './index.js'

const program = new Command()

program
  .name('bg2md')
  .description('Fetch Bible text from BibleGateway and convert to Obsidian markdown')
  .version('0.1.0')
  .option('--config <path>', 'path to config file', join(process.cwd(), 'bg2md.config.json'))
  .option('--version-code <code>', 'Bible version code (overrides config)')
  .option('--output <dir>', 'output directory (overrides config)')
  .option('--books <names...>', 'specific books to fetch (overrides config)')
  .option('--dry-run', 'print paths without writing files', false)
  .option('-v, --verbose', 'verbose logging', false)
  .action(async (opts) => {
    const overrides: Record<string, any> = {}
    if (opts.versionCode) overrides.version = opts.versionCode
    if (opts.output) overrides.outputDir = opts.output
    if (opts.books) overrides.books = opts.books

    try {
      await run(opts.config, overrides, opts.dryRun, opts.verbose)
    } catch (err: any) {
      console.error(`Error: ${err.message}`)
      process.exit(1)
    }
  })

program.parse()
