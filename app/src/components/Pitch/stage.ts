// The pitch panel is drawn on a fixed "stage" (1400 x 700 units) that scales as a whole,
// so the callout lines always end on the right spot of the figure.
import { FIGURE_VIEWBOX } from '../PlayerFigure/figureLayout'

export const STAGE_W = 1400
export const STAGE_H = 700

const [vbX, vbY, vbW, vbH] = FIGURE_VIEWBOX.split(' ').map(Number)
const SCALE = 0.58 // figure size relative to the source image
export const FIGURE_BOX = { x: 330, y: 75, width: vbW * SCALE, height: vbH * SCALE }

// Image pixel -> stage unit
export function toStage(p: { x: number; y: number }) {
  return { x: (p.x - vbX) * SCALE + FIGURE_BOX.x, y: (p.y - vbY) * SCALE + FIGURE_BOX.y }
}

export const BOX_W = 250
export const BOX_H = 80
export const LEFT_X = 20
export const RIGHT_X = STAGE_W - 20 - BOX_W
