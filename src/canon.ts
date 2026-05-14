export type Testament = 'OT' | 'NT'

export interface BookMeta {
  name: string
  /** Display title lines for the heading block (last line is always the book name) */
  titleLines: string[]
  testament: Testament
  /** 1-indexed position in canonical order */
  number: number
  chapters: number
}

export const BOOKS: BookMeta[] = [
  { name: 'Genesis', titleLines: ['The First Book of Moses,', 'Commonly Called', 'Genesis'], testament: 'OT', number: 1, chapters: 50 },
  { name: 'Exodus', titleLines: ['The Second Book of Moses,', 'Commonly Called', 'Exodus'], testament: 'OT', number: 2, chapters: 40 },
  { name: 'Leviticus', titleLines: ['The Third Book of Moses,', 'Commonly Called', 'Leviticus'], testament: 'OT', number: 3, chapters: 27 },
  { name: 'Numbers', titleLines: ['The Fourth Book of Moses,', 'Commonly Called', 'Numbers'], testament: 'OT', number: 4, chapters: 36 },
  { name: 'Deuteronomy', titleLines: ['The Fifth Book of Moses,', 'Commonly Called', 'Deuteronomy'], testament: 'OT', number: 5, chapters: 34 },
  { name: 'Joshua', titleLines: ['Joshua'], testament: 'OT', number: 6, chapters: 24 },
  { name: 'Judges', titleLines: ['Judges'], testament: 'OT', number: 7, chapters: 21 },
  { name: 'Ruth', titleLines: ['Ruth'], testament: 'OT', number: 8, chapters: 4 },
  { name: '1 Samuel', titleLines: ['The First Book of Samuel'], testament: 'OT', number: 9, chapters: 31 },
  { name: '2 Samuel', titleLines: ['The Second Book of Samuel'], testament: 'OT', number: 10, chapters: 24 },
  { name: '1 Kings', titleLines: ['The First Book of the Kings'], testament: 'OT', number: 11, chapters: 22 },
  { name: '2 Kings', titleLines: ['The Second Book of the Kings'], testament: 'OT', number: 12, chapters: 25 },
  { name: '1 Chronicles', titleLines: ['The First Book of the Chronicles'], testament: 'OT', number: 13, chapters: 29 },
  { name: '2 Chronicles', titleLines: ['The Second Book of the Chronicles'], testament: 'OT', number: 14, chapters: 36 },
  { name: 'Ezra', titleLines: ['Ezra'], testament: 'OT', number: 15, chapters: 10 },
  { name: 'Nehemiah', titleLines: ['Nehemiah'], testament: 'OT', number: 16, chapters: 13 },
  { name: 'Esther', titleLines: ['Esther'], testament: 'OT', number: 17, chapters: 10 },
  { name: 'Job', titleLines: ['Job'], testament: 'OT', number: 18, chapters: 42 },
  { name: 'Psalms', titleLines: ['Psalms'], testament: 'OT', number: 19, chapters: 150 },
  { name: 'Proverbs', titleLines: ['Proverbs'], testament: 'OT', number: 20, chapters: 31 },
  { name: 'Ecclesiastes', titleLines: ['Ecclesiastes'], testament: 'OT', number: 21, chapters: 12 },
  { name: 'Song of Solomon', titleLines: ['Song of Solomon'], testament: 'OT', number: 22, chapters: 8 },
  { name: 'Isaiah', titleLines: ['Isaiah'], testament: 'OT', number: 23, chapters: 66 },
  { name: 'Jeremiah', titleLines: ['Jeremiah'], testament: 'OT', number: 24, chapters: 52 },
  { name: 'Lamentations', titleLines: ['Lamentations'], testament: 'OT', number: 25, chapters: 5 },
  { name: 'Ezekiel', titleLines: ['Ezekiel'], testament: 'OT', number: 26, chapters: 48 },
  { name: 'Daniel', titleLines: ['Daniel'], testament: 'OT', number: 27, chapters: 12 },
  { name: 'Hosea', titleLines: ['Hosea'], testament: 'OT', number: 28, chapters: 14 },
  { name: 'Joel', titleLines: ['Joel'], testament: 'OT', number: 29, chapters: 3 },
  { name: 'Amos', titleLines: ['Amos'], testament: 'OT', number: 30, chapters: 9 },
  { name: 'Obadiah', titleLines: ['Obadiah'], testament: 'OT', number: 31, chapters: 1 },
  { name: 'Jonah', titleLines: ['Jonah'], testament: 'OT', number: 32, chapters: 4 },
  { name: 'Micah', titleLines: ['Micah'], testament: 'OT', number: 33, chapters: 7 },
  { name: 'Nahum', titleLines: ['Nahum'], testament: 'OT', number: 34, chapters: 3 },
  { name: 'Habakkuk', titleLines: ['Habakkuk'], testament: 'OT', number: 35, chapters: 3 },
  { name: 'Zephaniah', titleLines: ['Zephaniah'], testament: 'OT', number: 36, chapters: 3 },
  { name: 'Haggai', titleLines: ['Haggai'], testament: 'OT', number: 37, chapters: 2 },
  { name: 'Zechariah', titleLines: ['Zechariah'], testament: 'OT', number: 38, chapters: 14 },
  { name: 'Malachi', titleLines: ['Malachi'], testament: 'OT', number: 39, chapters: 4 },
  { name: 'Matthew', titleLines: ['The Gospel According to Matthew'], testament: 'NT', number: 40, chapters: 28 },
  { name: 'Mark', titleLines: ['The Gospel According to Mark'], testament: 'NT', number: 41, chapters: 16 },
  { name: 'Luke', titleLines: ['The Gospel According to Luke'], testament: 'NT', number: 42, chapters: 24 },
  { name: 'John', titleLines: ['The Gospel According to John'], testament: 'NT', number: 43, chapters: 21 },
  { name: 'Acts', titleLines: ['The Acts of the Apostles'], testament: 'NT', number: 44, chapters: 28 },
  { name: 'Romans', titleLines: ['Romans'], testament: 'NT', number: 45, chapters: 16 },
  { name: '1 Corinthians', titleLines: ['1 Corinthians'], testament: 'NT', number: 46, chapters: 16 },
  { name: '2 Corinthians', titleLines: ['2 Corinthians'], testament: 'NT', number: 47, chapters: 13 },
  { name: 'Galatians', titleLines: ['Galatians'], testament: 'NT', number: 48, chapters: 6 },
  { name: 'Ephesians', titleLines: ['Ephesians'], testament: 'NT', number: 49, chapters: 6 },
  { name: 'Philippians', titleLines: ['Philippians'], testament: 'NT', number: 50, chapters: 4 },
  { name: 'Colossians', titleLines: ['Colossians'], testament: 'NT', number: 51, chapters: 4 },
  { name: '1 Thessalonians', titleLines: ['1 Thessalonians'], testament: 'NT', number: 52, chapters: 5 },
  { name: '2 Thessalonians', titleLines: ['2 Thessalonians'], testament: 'NT', number: 53, chapters: 3 },
  { name: '1 Timothy', titleLines: ['1 Timothy'], testament: 'NT', number: 54, chapters: 6 },
  { name: '2 Timothy', titleLines: ['2 Timothy'], testament: 'NT', number: 55, chapters: 4 },
  { name: 'Titus', titleLines: ['Titus'], testament: 'NT', number: 56, chapters: 3 },
  { name: 'Philemon', titleLines: ['Philemon'], testament: 'NT', number: 57, chapters: 1 },
  { name: 'Hebrews', titleLines: ['Hebrews'], testament: 'NT', number: 58, chapters: 13 },
  { name: 'James', titleLines: ['James'], testament: 'NT', number: 59, chapters: 5 },
  { name: '1 Peter', titleLines: ['1 Peter'], testament: 'NT', number: 60, chapters: 5 },
  { name: '2 Peter', titleLines: ['2 Peter'], testament: 'NT', number: 61, chapters: 3 },
  { name: '1 John', titleLines: ['1 John'], testament: 'NT', number: 62, chapters: 5 },
  { name: '2 John', titleLines: ['2 John'], testament: 'NT', number: 63, chapters: 1 },
  { name: '3 John', titleLines: ['3 John'], testament: 'NT', number: 64, chapters: 1 },
  { name: 'Jude', titleLines: ['Jude'], testament: 'NT', number: 65, chapters: 1 },
  { name: 'Revelation', titleLines: ['Revelation'], testament: 'NT', number: 66, chapters: 22 },
]

const bookMap = new Map<string, BookMeta>(BOOKS.map(b => [b.name, b]))

export function getBook(name: string): BookMeta | undefined {
  return bookMap.get(name)
}

export function getAllBooks(): BookMeta[] {
  return BOOKS
}
