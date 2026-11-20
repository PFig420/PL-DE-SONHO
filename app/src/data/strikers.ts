// strikers.json is written by scripts/export_strikers.py from data/squads.json (first-team PL
// players only). Don't edit it by hand: change data/squads.json and rerun the script.
import strikersJson from './strikers.json'
import type { AttributeKey } from './attributes'
import { CLUB_INFO } from './clubs'
import type { Striker } from './types'
import { validateClubs, validateStrikers } from './validate'

// A missing rating is left out of the JSON; it stays undefined so validateStrikers can report it.
type RawStriker = Omit<Striker, 'ratings'> & { ratings: Partial<Record<AttributeKey, number>> }

export const strikers: Striker[] = (strikersJson as RawStriker[]).map((s) => ({
  ...s,
  ratings: s.ratings as Record<AttributeKey, number>,
}))

// Clubs that have at least one striker, in the same order as CLUB_INFO.
export const clubs = CLUB_INFO.filter((c) => strikers.some((s) => s.club === c.name))

// Problems found at startup (the app shows an error screen if this isn't empty).
export function checkData(): string[] {
  const errors = [...validateStrikers(strikers), ...validateClubs(CLUB_INFO)]
  for (const s of strikers) {
    if (!CLUB_INFO.some((c) => c.name === s.club)) errors.push(`Clube sem dados de apresentação: ${s.club}`)
  }
  return errors
}

export const strikerById = (id: number): Striker | undefined => strikers.find((s) => s.id === id)
export const clubInfoByName = (name: string) => CLUB_INFO.find((c) => c.name === name)
