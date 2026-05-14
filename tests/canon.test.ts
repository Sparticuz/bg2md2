import { describe, it, expect } from 'vitest'
import { getBook, getAllBooks, BOOKS } from '../src/canon.js'

describe('canon', () => {
  it('has 66 books', () => {
    expect(BOOKS.length).toBe(66)
  })

  it('Genesis is book 1 with 50 chapters', () => {
    const gen = getBook('Genesis')
    expect(gen).toBeDefined()
    expect(gen!.number).toBe(1)
    expect(gen!.chapters).toBe(50)
    expect(gen!.testament).toBe('OT')
  })

  it('Revelation is book 66 with 22 chapters', () => {
    const rev = getBook('Revelation')
    expect(rev).toBeDefined()
    expect(rev!.number).toBe(66)
    expect(rev!.chapters).toBe(22)
    expect(rev!.testament).toBe('NT')
  })

  it('John is NT', () => {
    expect(getBook('John')!.testament).toBe('NT')
  })

  it('getAllBooks returns all 66', () => {
    expect(getAllBooks().length).toBe(66)
  })

  it('Genesis has display title lines', () => {
    const gen = getBook('Genesis')
    expect(gen!.titleLines.length).toBeGreaterThan(0)
    expect(gen!.titleLines[gen!.titleLines.length - 1]).toBe('Genesis')
  })

  it('returns undefined for unknown book', () => {
    expect(getBook('Hezekiah')).toBeUndefined()
  })
})
