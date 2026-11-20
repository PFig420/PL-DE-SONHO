import type { AttributeKey } from '../../data/attributes'
import { LEFT_X, RIGHT_X } from './stage'

// Which side of the figure each callout box sits on, and its top edge in stage units.
export const CALLOUT_BOX: Record<AttributeKey, { side: 'left' | 'right'; y: number }> = {
  fisico: { side: 'left', y: 60 },
  velocidade: { side: 'left', y: 380 },
  jogo_aereo: { side: 'right', y: 30 },
  faro_de_golo: { side: 'left', y: 60 }, // same slot as Físico, which is on the other tab
  passe: { side: 'left', y: 500 },
  remate: { side: 'right', y: 470 },
  drible: { side: 'right', y: 330 },
}

export const boxX = (key: AttributeKey) => (CALLOUT_BOX[key].side === 'left' ? LEFT_X : RIGHT_X)
