import { useId } from 'react'
import type { AttributeKey } from '../../data/attributes'
import type { Kit } from '../../data/clubs'
import { strikerById } from '../../data/strikers'
import type { Slots } from '../../game/overall'
import { attributeLabels, pt } from '../../i18n/pt'
import type { Region } from './anchors'
import { FIGURE_IMAGES, GARMENT_MASKS } from './figureAssets'
import { FIGURE_BOX_IN_IMAGE as BOX, FIGURE_VIEWBOX } from './figureLayout'
import { kitColours } from './kitColours'
import styles from './PlayerFigure.module.css'

// The figure is a picture of a player in an all-black kit. Four attributes unlock a garment:
// Físico the shirt, Velocidade the shorts, Passe the standing leg's sock and boot, Remate the
// kicking leg's. Jogo Aéreo, Faro de Golo and Drible don't change the figure.
const REGION_OF: Partial<Record<AttributeKey, Region>> = {
  fisico: 'torso',
  velocidade: 'thighs',
  passe: 'standingFoot',
  remate: 'kickingFoot',
}

// Size of one stripe, hoop or check square, in the image's pixels.
const STRIPE = 36
// Length of a stripe or hoop tile: longer than the shirt, so the tile never repeats along it
// (repeating short tiles leaves thin seams in some renderers).
const LONG = 2000

// Locked garments get diagonal stripes, so they can never be mistaken for a black kit.
const HATCH_ID = 'empty-hatch'
const EMPTY_FILL = `url(#${HATCH_ID})`

// The shirt's pattern as SVG shapes (the share image draws the same tiles on a canvas).
function ShirtPattern({ id, kit }: { id: string; kit: Kit }) {
  const n = kit.colors.length
  if (kit.pattern === 'checks') {
    const [a, b = a] = kit.colors
    return (
      <pattern id={id} width={STRIPE * 2} height={STRIPE * 2} patternUnits="userSpaceOnUse">
        <rect width={STRIPE * 2} height={STRIPE * 2} fill={a} />
        <rect x={STRIPE} width={STRIPE} height={STRIPE} fill={b} />
        <rect y={STRIPE} width={STRIPE} height={STRIPE} fill={b} />
      </pattern>
    )
  }
  const vertical = kit.pattern === 'stripes'
  return (
    <pattern
      id={id}
      width={vertical ? STRIPE * n : LONG}
      height={vertical ? LONG : STRIPE * n}
      patternUnits="userSpaceOnUse"
    >
      {kit.colors.map((color, i) =>
        vertical ? (
          <rect key={i} x={i * STRIPE} width={STRIPE} height={LONG} fill={color} />
        ) : (
          <rect key={i} y={i * STRIPE} width={LONG} height={STRIPE} fill={color} />
        ),
      )}
    </pattern>
  )
}

// One garment's mask: white where the garment is (luminance mask from an asset image).
function GarmentMask({ id, href }: { id: string; href: string }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" {...BOX}>
      <image href={href} {...BOX} />
    </mask>
  )
}

// Colours one garment: the colour is "screened" onto the black cloth through the garment's mask,
// so black becomes exactly that colour (the shade layer on top brings the folds back).
function Paint({ part, mask, fill }: { part: string; mask: string; fill: string }) {
  return (
    <g data-part={part} mask={`url(#${mask})`} className={styles.paint}>
      <rect {...BOX} fill={fill} className={styles.part} />
    </g>
  )
}

// Used inside another <svg> (the pitch), so x, y, width and height place it in that drawing.
interface Props {
  slots: Slots
  x?: number
  y?: number
  width?: number
  height?: number
}

export function PlayerFigure({ slots, x, y, width, height }: Props) {
  // ids must be unique on the page, and useId's colons aren't safe inside url(#…)
  const uid = useId().replace(/:/g, '')
  const id = (name: string) => `${name}-${uid}`

  // tooltip per garment
  const titles = {} as Record<Region, string>
  for (const [key, region] of Object.entries(REGION_OF) as [AttributeKey, Region][]) {
    const slot = slots[key]
    const striker = slot ? strikerById(slot.strikerId) : undefined
    titles[region] = striker ? `${attributeLabels[key]}: ${striker.name}` : attributeLabels[key]
  }
  // Shirt: the Físico striker's club home kit. Socks: each leg's club colour. Shorts: the default.
  const colours = kitColours(slots)
  const kit = colours.shirt
  const shirtFill = kit ? (kit.pattern === 'plain' ? kit.colors[0] : `url(#${id('shirt')})`) : EMPTY_FILL
  const sleeveFill = kit?.sleeves ?? EMPTY_FILL
  const shortsFill = colours.shorts ?? EMPTY_FILL

  const filled: Record<Region, boolean> = {
    torso: !!slots.fisico,
    thighs: !!slots.velocidade,
    standingFoot: !!slots.passe,
    kickingFoot: !!slots.remate,
  }

  return (
    <svg x={x} y={y} width={width} height={height} viewBox={FIGURE_VIEWBOX} role="img" aria-label={pt.figureLabel}>
      <defs>
        {/* Stripes for locked garments. Sizes are in the image's pixels. */}
        <pattern id={HATCH_ID} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="24" height="24" fill="#2a3440" />
          <rect width="9" height="24" fill="#4a5a6e" />
        </pattern>
        {kit && kit.pattern !== 'plain' && <ShirtPattern id={id('shirt')} kit={kit} />}
        <GarmentMask id={id('m-shirt')} href={GARMENT_MASKS.shirt} />
        <GarmentMask id={id('m-sleeves')} href={GARMENT_MASKS.sleeves} />
        <GarmentMask id={id('m-shorts')} href={GARMENT_MASKS.shorts} />
        <GarmentMask id={id('m-sock-standing')} href={GARMENT_MASKS.sockStanding} />
        <GarmentMask id={id('m-boot-standing')} href={GARMENT_MASKS.bootStanding} />
        <GarmentMask id={id('m-sock-kicking')} href={GARMENT_MASKS.sockKicking} />
        <GarmentMask id={id('m-boot-kicking')} href={GARMENT_MASKS.bootKicking} />
      </defs>

      <image href={FIGURE_IMAGES.base} {...BOX} />

      <g data-region="torso" data-filled={filled.torso}>
        <title>{titles.torso}</title>
        <Paint part="shirt" mask={id('m-shirt')} fill={shirtFill} />
        <Paint part="sleeve" mask={id('m-sleeves')} fill={sleeveFill} />
      </g>
      <g data-region="thighs" data-filled={filled.thighs}>
        <title>{titles.thighs}</title>
        <Paint part="shorts" mask={id('m-shorts')} fill={shortsFill} />
      </g>
      {/* Boots are the picture's own black boots; they're only striped while the leg is locked. */}
      <g data-region="standingFoot" data-filled={filled.standingFoot}>
        <title>{titles.standingFoot}</title>
        <Paint part="sock" mask={id('m-sock-standing')} fill={colours.sockStanding ?? EMPTY_FILL} />
        {!filled.standingFoot && <Paint part="boot" mask={id('m-boot-standing')} fill={EMPTY_FILL} />}
      </g>
      <g data-region="kickingFoot" data-filled={filled.kickingFoot}>
        <title>{titles.kickingFoot}</title>
        <Paint part="sock" mask={id('m-sock-kicking')} fill={colours.sockKicking ?? EMPTY_FILL} />
        {!filled.kickingFoot && <Paint part="boot" mask={id('m-boot-kicking')} fill={EMPTY_FILL} />}
      </g>

      {/* the cloth's folds, multiplied over the colours (white elsewhere, so nothing else changes) */}
      <image href={FIGURE_IMAGES.shade} {...BOX} className={styles.shade} />
    </svg>
  )
}
