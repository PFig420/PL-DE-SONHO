// What each garment of the figure wears for a build. Used by the figure on the page and by the
// shareable season image, so both always match. `undefined` = that garment is still locked.
import type { AttributeKey } from '../../data/attributes'
import type { Kit } from '../../data/clubs'
import { clubInfoByName, strikerById } from '../../data/strikers'
import type { Slots } from '../../game/overall'

export const SHORTS = '#f1f5f9' // default shorts, the same for everyone

export interface KitColours {
  shirt?: Kit // Físico: the club's home kit (its sleeves included)
  shorts?: string // Velocidade: the default shorts
  sockStanding?: string // Passe: club colour
  sockKicking?: string // Remate: club colour
}

const clubOf = (slots: Slots, key: AttributeKey) => {
  const slot = slots[key]
  const striker = slot ? strikerById(slot.strikerId) : undefined
  return striker ? clubInfoByName(striker.club) : undefined
}

export function kitColours(slots: Slots): KitColours {
  return {
    shirt: clubOf(slots, 'fisico')?.kit,
    shorts: slots.velocidade ? SHORTS : undefined,
    sockStanding: clubOf(slots, 'passe')?.primary,
    sockKicking: clubOf(slots, 'remate')?.primary,
  }
}
