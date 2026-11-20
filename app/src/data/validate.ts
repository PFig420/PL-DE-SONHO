import { ATTRIBUTE_KEYS } from './attributes'
import type { Striker } from './types'

// Returns a list of problems; an empty list means the data is fine.
export function validateStrikers(strikers: readonly Striker[]): string[] {
  const errors: string[] = []
  if (strikers.length === 0) errors.push('Não há pontas de lança.')

  const seen = new Set<number>()
  for (const s of strikers) {
    if (seen.has(s.id)) errors.push(`id repetido: ${s.id} (${s.name})`)
    seen.add(s.id)

    for (const key of ATTRIBUTE_KEYS) {
      const v = s.ratings[key]
      if (v === undefined || v === null) {
        errors.push(`${s.name} (id ${s.id}): falta ${key}`)
      } else if (!Number.isInteger(v) || v < 1 || v > 10) {
        errors.push(`${s.name} (id ${s.id}): ${key} = ${v} (tem de ser um inteiro de 1 a 10)`)
      }
    }
  }
  return errors
}

// Club strength for the season simulation: a whole number from 1 to 10.
const HEX = /^#[0-9a-f]{6}$/i

export function validateClubs(
  clubs: readonly { name: string; forca: number; kit?: { colors: string[]; sleeves: string } }[],
): string[] {
  const errors: string[] = []
  for (const c of clubs) {
    if (!Number.isInteger(c.forca) || c.forca < 1 || c.forca > 10) {
      errors.push(`${c.name}: forca = ${c.forca} (tem de ser um inteiro de 1 a 10)`)
    }
    if (c.kit) {
      const colours = [...c.kit.colors, c.kit.sleeves]
      if (c.kit.colors.length === 0 || colours.some((col) => !HEX.test(col))) {
        errors.push(`${c.name}: cores do equipamento inválidas (${colours.join(', ')}); usa #rrggbb`)
      }
    }
  }
  return errors
}
