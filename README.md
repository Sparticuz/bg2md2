# bg2md

Fetches Bible text from BibleGateway and converts it to Obsidian-compatible markdown.

Output follows the [camelChief format](https://github.com/camelChief/markdown-webp) and is compatible with the [local-bible-ref](https://github.com/camelChief/local-bible-ref) Obsidian plugin.

## Installation

```bash
npm install -g bg2md
```

## Usage

```
bg2md [options]

Options:
  --config <path>         Path to config file (default: ./bg2md.config.json)
  --version-code <code>   Bible version code (overrides config)
  --output <dir>          Output directory (overrides config)
  --books <names...>      Specific books to fetch (overrides config)
  --dry-run               Print paths without writing files
  -v, --verbose           Verbose logging
  -h, --help              Show help
```

## Configuration

Create a `bg2md.config.json` in your working directory:

```json
{
  "version": "CSB",
  "source": "biblegateway",
  "outputDir": "./Scripture",
  "pathPattern": "{version}/{book}/{book} {chapter}",
  "wikilinks": true,
  "boldWordsOfJesus": false,
  "includeHeaders": false,
  "requestDelayMs": 500
}
```

## Output Structure

```
Scripture/
  CSB/
    Genesis/
      Genesis 1.md
      Genesis 2.md
      ...
    Exodus/
      ...
```

Each file includes YAML frontmatter compatible with Dataview and navigation wikilinks.

## Copyright Notice

You must comply with BibleGateway's [usage terms](https://support.biblegateway.com/hc/en-us/articles/360001398808) and the copyright restrictions of the translation you fetch. The WEB (World English Bible) is public domain. Many other translations have strict limits on reproduction.
