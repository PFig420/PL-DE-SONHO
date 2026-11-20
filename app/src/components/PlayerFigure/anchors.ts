// Where each attribute's callout line ends, in the source image's pixels (see figureLayout.ts).
import type { AttributeKey } from '../../data/attributes'

// The garments that attributes unlock: shirt, shorts, and each leg's sock and boot.
export type Region = 'torso' | 'thighs' | 'standingFoot' | 'kickingFoot'

// Every attribute's box has a line to the player. Jogo Aéreo, Faro de Golo and Drible point at the
// head and the shorts, though they don't change the figure.
export const ANCHOR_OF: Record<AttributeKey, { x: number; y: number }> = {
  fisico: { x: 580, y: 280 }, // shirt
  velocidade: { x: 600, y: 520 }, // shorts
  jogo_aereo: { x: 675, y: 75 }, // top of the head
  faro_de_golo: { x: 625, y: 95 }, // left side of the hair
  passe: { x: 680, y: 800 }, // standing sock
  remate: { x: 900, y: 615 }, // kicking sock
  drible: { x: 735, y: 470 }, // shorts (upper right, clear of Velocidade's point)
}
