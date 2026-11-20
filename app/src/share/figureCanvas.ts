// Draws the player figure in his kit onto a canvas, the same way the page does it in SVG:
// each garment's colour is "screened" onto the black cloth through its mask, then the fold
// shading is multiplied on top.
import type { Kit } from '../data/clubs'
import { FIGURE_IMAGES, GARMENT_MASKS } from '../components/PlayerFigure/figureAssets'
import { FIGURE_BOX_IN_IMAGE } from '../components/PlayerFigure/figureLayout'
import type { KitColours } from '../components/PlayerFigure/kitColours'
import { ctx2d, type CanvasEnv } from './canvasEnv'

const STRIPE = 36 // same stripe size as the page's figure (image pixels)

// One repeat of the shirt's pattern, as a small canvas.
function patternTile(kit: Kit, env: CanvasEnv): HTMLCanvasElement {
  const n = kit.colors.length
  if (kit.pattern === 'checks') {
    const [a, b = a] = kit.colors
    const tile = env.createCanvas(STRIPE * 2, STRIPE * 2)
    const ctx = ctx2d(tile)
    ctx.fillStyle = a
    ctx.fillRect(0, 0, STRIPE * 2, STRIPE * 2)
    ctx.fillStyle = b
    ctx.fillRect(STRIPE, 0, STRIPE, STRIPE)
    ctx.fillRect(0, STRIPE, STRIPE, STRIPE)
    return tile
  }
  const vertical = kit.pattern === 'stripes'
  const tile = env.createCanvas(vertical ? STRIPE * n : 64, vertical ? 64 : STRIPE * n)
  const ctx = ctx2d(tile)
  kit.colors.forEach((colour, i) => {
    ctx.fillStyle = colour
    if (vertical) ctx.fillRect(i * STRIPE, 0, STRIPE, 64)
    else ctx.fillRect(0, i * STRIPE, 64, STRIPE)
  })
  return tile
}

// The masks are greyscale (white = garment); canvas masking needs that as transparency.
function alphaMask(img: CanvasImageSource, width: number, height: number, env: CanvasEnv): HTMLCanvasElement {
  const canvas = env.createCanvas(width, height)
  const ctx = ctx2d(canvas)
  ctx.drawImage(img, 0, 0, width, height)
  const data = ctx.getImageData(0, 0, width, height)
  const px = data.data
  for (let i = 0; i < px.length; i += 4) {
    px[i + 3] = px[i] // alpha = brightness
    px[i] = px[i + 1] = px[i + 2] = 0
  }
  ctx.putImageData(data, 0, 0)
  return canvas
}

export async function drawFigure(colours: KitColours, env: CanvasEnv): Promise<HTMLCanvasElement> {
  const { width, height } = FIGURE_BOX_IN_IMAGE
  const load = (src: string) => env.loadImage(src)
  const [base, shade, shirt, sleeves, shorts, sockStanding, sockKicking] = await Promise.all([
    load(FIGURE_IMAGES.base),
    load(FIGURE_IMAGES.shade),
    load(GARMENT_MASKS.shirt),
    load(GARMENT_MASKS.sleeves),
    load(GARMENT_MASKS.shorts),
    load(GARMENT_MASKS.sockStanding),
    load(GARMENT_MASKS.sockKicking),
  ])

  const figure = env.createCanvas(width, height)
  const ctx = ctx2d(figure)
  ctx.drawImage(base, 0, 0, width, height)

  // Paint one garment: fill a layer, keep only the garment's pixels, screen it onto the figure.
  const paint = (mask: CanvasImageSource, fill: string | CanvasPattern | undefined) => {
    if (fill === undefined) return // locked: leave the black cloth
    const layer = env.createCanvas(width, height)
    const l = ctx2d(layer)
    l.fillStyle = fill
    l.fillRect(0, 0, width, height)
    l.globalCompositeOperation = 'destination-in'
    l.drawImage(alphaMask(mask, width, height, env), 0, 0)
    ctx.globalCompositeOperation = 'screen'
    ctx.drawImage(layer, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
  }

  const kit = colours.shirt
  const shirtFill = kit
    ? kit.pattern === 'plain'
      ? kit.colors[0]
      : (ctx.createPattern(patternTile(kit, env), 'repeat') ?? kit.colors[0])
    : undefined
  paint(shirt, shirtFill)
  paint(sleeves, kit?.sleeves)
  paint(shorts, colours.shorts)
  paint(sockStanding, colours.sockStanding)
  paint(sockKicking, colours.sockKicking)

  // folds back on, then cut back to the player's outline (multiply paints the empty background)
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(shade, 0, 0, width, height)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(base, 0, 0, width, height)
  ctx.globalCompositeOperation = 'source-over'
  return figure
}
