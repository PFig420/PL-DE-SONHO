// The shareable season image: a 1080×1920 PNG (phone-story size) with the club, the player in his
// kit, the overall rating, the season stats, the build and the top-scorer race.
import { ATTRIBUTES } from '../data/attributes'
import type { ClubInfo } from '../data/clubs'
import { clubInfoByName, strikerById } from '../data/strikers'
import { formatOverall, overall, type Slots } from '../game/overall'
import { attributeLabels, goalTypeLabels, pt } from '../i18n/pt'
import type { GoalType, SeasonLine, SeasonResult } from '../sim/types'
import { kitColours } from '../components/PlayerFigure/kitColours'
import { ratingColour } from '../components/RatingBadge/ratingColour'
import { ctx2d, type CanvasEnv } from './canvasEnv'
import { drawFigure } from './figureCanvas'

export const IMAGE_W = 1080
export const IMAGE_H = 1920

// Same colours as src/styles/tokens.css (a canvas can't read CSS variables reliably).
const C = {
  bg: '#07090d',
  panel: '#0e131a',
  border: '#243040',
  text: '#f1f5f9',
  muted: '#8794a6',
  glow: '#2dd4bf',
  silver: '#e2e8f0',
  pitch: '#1f6b35',
  pitch2: '#247a3c',
}
const RATING = { red: '#ef4444', orange: '#f97316', yellow: '#eab308', green: '#22c55e', blue: '#3b82f6' }
const FONT = "'Oswald', 'Arial Narrow', sans-serif"
const M = 60 // side margin

export interface SeasonImageInput {
  club: ClubInfo
  line: SeasonLine // the built striker's season
  place: number // in the scorer ranking, 1 = Bola de Prata
  ranking: readonly SeasonLine[] // every striker, best scorer first
  slots: Slots // the build
}

// The image's input for a finished season.
export function seasonImageInput(result: SeasonResult, slots: Slots): SeasonImageInput {
  const club = clubInfoByName(result.club)
  if (!club) throw new Error(`unknown club ${result.club}`)
  const place = result.scorers.findIndex((l) => l.isUser) + 1
  return { club, line: result.userLine, place, ranking: result.scorers, slots }
}

export interface RaceRow {
  place: number
  line: SeasonLine
}

// The top `n` scorers, plus the built striker's own row if he isn't among them.
export function raceRows(ranking: readonly SeasonLine[], n = 5): RaceRow[] {
  const rows = ranking.slice(0, n).map((line, i) => ({ place: i + 1, line }))
  const userIndex = ranking.findIndex((l) => l.isUser)
  if (userIndex >= n) rows.push({ place: userIndex + 1, line: ranking[userIndex] })
  return rows
}

const GOAL_TYPES: GoalType[] = ['area', 'isolado', 'cabeca', 'distancia', 'penalti']

export async function drawSeasonImage(input: SeasonImageInput, env: CanvasEnv): Promise<HTMLCanvasElement> {
  await env.fontsReady()
  const figure = await drawFigure(kitColours(input.slots), env)
  const canvas = env.createCanvas(IMAGE_W, IMAGE_H)
  const ctx = ctx2d(canvas)
  const { club, line, place, slots } = input

  const font = (size: number, weight = 500) => `${weight} ${size}px ${FONT}`
  const text = (s: string, x: number, y: number, size: number, colour: string, opts: TextOpts = {}) => {
    ctx.font = font(size, opts.weight)
    ctx.fillStyle = colour
    ctx.textAlign = opts.align ?? 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.letterSpacing = opts.spacing ? `${opts.spacing}px` : '0px'
    ctx.fillText(opts.maxWidth ? fit(ctx, s, opts.maxWidth) : s, x, y)
    ctx.letterSpacing = '0px'
  }
  const box = (x: number, y: number, w: number, h: number, fill: string, stroke?: string, r = 18) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }

  // background
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, IMAGE_W, IMAGE_H)

  // header
  text('PL DE SONHO', M, 100, 44, C.glow, { weight: 700, spacing: 6 })
  text(pt.shareLeague, IMAGE_W - M, 100, 28, C.muted, { align: 'right', spacing: 3 })
  text(pt.shareHeading, M, 175, 64, C.text, { weight: 700, spacing: 4 })

  // club band
  box(M, 205, IMAGE_W - 2 * M, 84, club.primary, club.primary === C.bg ? C.border : undefined, 14)
  text(club.name.toUpperCase(), IMAGE_W / 2, 264, 44, club.secondary, {
    weight: 700,
    align: 'center',
    spacing: 4,
    maxWidth: IMAGE_W - 2 * M - 40,
  })

  // the player on a pitch-striped panel
  const panel = { x: M, y: 315, w: IMAGE_W - 2 * M, h: 600 }
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 22)
  ctx.clip()
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? C.pitch : C.pitch2
    ctx.fillRect(panel.x, panel.y + (i * panel.h) / 8, panel.w, panel.h / 8 + 1)
  }
  const scale = Math.min((panel.w - 40) / figure.width, (panel.h - 30) / figure.height)
  const fw = figure.width * scale
  const fh = figure.height * scale
  ctx.drawImage(figure, panel.x + (panel.w - fw) / 2 + 40, panel.y + (panel.h - fh) / 2 + 10, fw, fh)
  ctx.restore()

  // overall rating, in the empty bottom-left corner of the panel
  const ov = overall(slots)
  const ovY = panel.y + panel.h - 174
  box(panel.x + 24, ovY, 170, 150, 'rgba(7, 9, 13, 0.82)', C.glow)
  text(pt.overall, panel.x + 109, ovY + 42, 26, C.muted, { align: 'center', spacing: 4 })
  text(formatOverall(ov), panel.x + 109, ovY + 124, 76, C.text, { weight: 700, align: 'center' })

  // place in the scorer race
  const placeY = 975
  if (place === 1) text(pt.bolaDePrata, IMAGE_W / 2, placeY, 54, C.silver, { weight: 700, align: 'center', spacing: 6 })
  else text(pt.scorerPlace(place), IMAGE_W / 2, placeY, 40, C.text, { align: 'center' })

  // stats tiles
  const stats: [string, string][] = [
    [pt.statMatches, String(line.matches)],
    [pt.statGoals, String(line.goals)],
    [pt.statAssists, String(line.assists)],
    [pt.statRating, line.avgRating?.toFixed(1) ?? '–'],
  ]
  const tileW = (IMAGE_W - 2 * M - 3 * 20) / 4
  stats.forEach(([label, value], i) => {
    const x = M + i * (tileW + 20)
    box(x, 1005, tileW, 140, C.panel, C.border)
    text(value, x + tileW / 2, 1090, 72, C.text, { weight: 700, align: 'center' })
    text(label.toUpperCase(), x + tileW / 2, 1128, 24, C.muted, { align: 'center', spacing: 3 })
  })

  // two columns: the build (left) and the goals by type (right)
  const colTop = 1175
  const leftW = 560
  const rightX = M + leftW + 30
  const rightW = IMAGE_W - M - rightX
  box(M, colTop, leftW, 410, C.panel, C.border)
  box(rightX, colTop, rightW, 410, C.panel, C.border)

  text(pt.shareBuild, M + 24, colTop + 50, 28, C.muted, { spacing: 4 })
  ATTRIBUTES.forEach(({ key }, i) => {
    const y = colTop + 95 + i * 46
    const slot = slots[key]
    const striker = slot ? strikerById(slot.strikerId) : undefined
    text(attributeLabels[key], M + 24, y, 26, C.muted)
    text(striker?.name ?? '–', M + 200, y, 26, C.text, { maxWidth: leftW - 200 - 90 })
    if (slot) {
      box(M + leftW - 74, y - 30, 52, 38, RATING[ratingColour(slot.value)], undefined, 8)
      text(String(slot.value), M + leftW - 48, y - 1, 28, '#07090d', { weight: 700, align: 'center' })
    }
  })

  text(pt.goalsByType.toUpperCase(), rightX + 24, colTop + 50, 28, C.muted, { spacing: 4 })
  GOAL_TYPES.forEach((t, i) => {
    const y = colTop + 95 + i * 52
    text(goalTypeLabels[t], rightX + 24, y, 28, C.text, { maxWidth: rightW - 100 })
    text(String(line.goalsByType[t]), rightX + rightW - 24, y, 32, C.text, { weight: 700, align: 'right' })
  })
  text(pt.penalties(line.penaltiesScored, line.penaltiesTaken), rightX + 24, colTop + 380, 26, C.muted)

  // the scorer race
  const raceTop = 1645
  text(pt.topScorers.toUpperCase(), M, raceTop, 28, C.muted, { spacing: 4 })
  raceRows(input.ranking).forEach(({ place: p, line: l }, i) => {
    const y = raceTop + 44 + i * 34
    const colour = l.isUser ? C.glow : C.text
    const name = l.isUser ? pt.shareMe : l.name
    text(`${p}.`, M, y, 26, colour, { weight: l.isUser ? 700 : 400 })
    text(name, M + 60, y, 26, colour, { weight: l.isUser ? 700 : 400, maxWidth: 640 })
    text(clubInfoByName(l.club)?.code ?? '', M + 760, y, 26, C.muted)
    text(String(l.goals), IMAGE_W - M, y, 26, colour, { weight: 700, align: 'right' })
  })

  return canvas
}

interface TextOpts {
  weight?: number
  align?: CanvasTextAlign
  spacing?: number
  maxWidth?: number
}

// Shortens `s` with an ellipsis until it fits in `maxWidth` (with the current font).
function fit(ctx: CanvasRenderingContext2D, s: string, maxWidth: number): string {
  if (ctx.measureText(s).width <= maxWidth) return s
  let out = s
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1)
  return `${out.trimEnd()}…`
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not encode the image'))), 'image/png'),
  )
}
