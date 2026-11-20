import { ATTRIBUTE_KEYS } from './attributes'
import { CLUB_INFO } from './clubs'
import { checkData, clubs, strikers } from './strikers'
import type { Striker } from './types'
import { validateClubs, validateStrikers } from './validate'

const good = (id: number): Striker => ({
  id,
  name: `Ponta ${id}`,
  number: '9',
  club: 'Benfica',
  ratings: Object.fromEntries(ATTRIBUTE_KEYS.map((k) => [k, 5])) as Striker['ratings'],
})

describe('real data', () => {
  it('passes validation', () => {
    expect(validateStrikers(strikers)).toEqual([])
    expect(checkData()).toEqual([])
  })

  // No fixed counts: tagging or untagging a striker must not break the tests.
  it('has strikers, and every striker’s club is in clubs.ts', () => {
    expect(strikers.length).toBeGreaterThan(0)
    const known = new Set(CLUB_INFO.map((c) => c.name))
    for (const s of strikers) expect(known).toContain(s.club)
    // `clubs` = the clubs that have at least one striker
    expect(new Set(clubs.map((c) => c.name))).toEqual(new Set(strikers.map((s) => s.club)))
  })

  it('has unique club names and codes in clubs.ts', () => {
    expect(new Set(CLUB_INFO.map((c) => c.name)).size).toBe(CLUB_INFO.length)
    expect(new Set(CLUB_INFO.map((c) => c.code)).size).toBe(CLUB_INFO.length)
  })
})

describe('validateStrikers', () => {
  it('accepts good data', () => {
    expect(validateStrikers([good(1), good(2)])).toEqual([])
  })

  it.each([0, 11, 5.5, -1])('rejects a rating of %s', (bad) => {
    const s = good(1)
    s.ratings.passe = bad
    expect(validateStrikers([s])).toHaveLength(1)
  })

  it('rejects a missing rating', () => {
    const s = good(1)
    delete (s.ratings as Partial<Striker['ratings']>).drible
    expect(validateStrikers([s])).toHaveLength(1)
  })

  it('rejects duplicate ids', () => {
    expect(validateStrikers([good(1), good(1)])).toHaveLength(1)
  })

  it('rejects an empty list', () => {
    expect(validateStrikers([])).toHaveLength(1)
  })
})

describe('validateClubs', () => {
  it('accepts every club in clubs.ts', () => {
    expect(validateClubs(CLUB_INFO)).toEqual([])
  })

  it.each([0, 11, 5.5, -1, NaN])('rejects a forca of %s', (bad) => {
    expect(validateClubs([{ name: 'X', forca: bad }])).toHaveLength(1)
  })

  it.each([[[]], [['red']], [['#fff']]])('rejects kit colours %j', (colors) => {
    expect(validateClubs([{ name: 'X', forca: 5, kit: { colors, sleeves: '#ffffff' } }])).toHaveLength(1)
  })
})
