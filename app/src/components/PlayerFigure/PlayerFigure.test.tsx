import { render } from '@testing-library/react'
import { CLUB_INFO } from '../../data/clubs'
import { strikers } from '../../data/strikers'
import { initialState } from '../../game/reducer'
import { PlayerFigure } from './PlayerFigure'

const empty = initialState().slots
const one = (id: number) => ({ strikerId: id, value: 5 })
const HATCH = 'url(#empty-hatch)'

// the fills painted onto one garment of a region, e.g. paints(c, 'thighs', 'shorts')
const paints = (c: HTMLElement, region: string, part: string) =>
  [...c.querySelectorAll(`[data-region="${region}"] [data-part="${part}"] rect`)].map((r) => r.getAttribute('fill'))
const filled = (c: HTMLElement, region: string) =>
  c.querySelector(`[data-region="${region}"]`)?.getAttribute('data-filled')

const clubOf = (id: number) => CLUB_INFO.find((c) => c.name === strikers.find((s) => s.id === id)!.club)!
const oneStrikerPerClub = [...new Set(strikers.map((s) => s.club))].map((club) => strikers.find((s) => s.club === club)!.id)

it('is the picture, with every garment striped while locked', () => {
  const { container } = render(<PlayerFigure slots={empty} />)
  expect(container.querySelector('image')).not.toBeNull()
  expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(0)
  const garments = container.querySelectorAll('[data-part] rect')
  expect(garments).toHaveLength(7) // shirt, sleeves, shorts, 2 socks, 2 boots
  for (const g of garments) expect(g.getAttribute('fill')).toBe(HATCH)
})

it('only changes the shirt, shorts, socks and boots', () => {
  const id = strikers[0].id
  const all = Object.fromEntries(Object.keys(empty).map((k) => [k, one(id)])) as typeof empty
  const { container } = render(<PlayerFigure slots={all} />)
  const regions = [...container.querySelectorAll('[data-region]')].map((g) => g.getAttribute('data-region'))
  expect(regions).toEqual(['torso', 'thighs', 'standingFoot', 'kickingFoot'])

  // Jogo Aéreo, Faro de Golo and Drible alone unlock nothing
  const { container: c2 } = render(
    <PlayerFigure slots={{ ...empty, jogo_aereo: one(id), faro_de_golo: one(id), drible: one(id) }} />,
  )
  expect(c2.querySelectorAll('[data-filled="true"]')).toHaveLength(0)
})

it("dresses the shirt in the Físico striker's home kit", () => {
  for (const id of oneStrikerPerClub) {
    const { kit } = clubOf(id)
    const { container, unmount } = render(<PlayerFigure slots={{ ...empty, fisico: one(id) }} />)
    const [fill] = paints(container, 'torso', 'shirt')
    if (kit.pattern === 'plain') {
      expect(fill).toBe(kit.colors[0])
    } else {
      const pattern = container.querySelector(`pattern[id="${fill!.slice('url(#'.length, -1)}"]`)!
      const colours = new Set([...pattern.querySelectorAll('rect')].map((r) => r.getAttribute('fill')))
      expect(colours).toEqual(new Set(kit.colors))
    }
    expect(paints(container, 'torso', 'sleeve')).toEqual([kit.sleeves])
    unmount()
  }
})

it('gives everyone the same default shorts', () => {
  const [a, b] = oneStrikerPerClub
  const shortsFor = (id: number) => {
    const { container, unmount } = render(<PlayerFigure slots={{ ...empty, velocidade: one(id) }} />)
    const fill = paints(container, 'thighs', 'shorts')
    unmount()
    return fill
  }
  expect(shortsFor(a)[0]).toMatch(/^#/)
  expect(shortsFor(b)).toEqual(shortsFor(a))
})

it("colours each sock with its striker's club, and shows the picture's black boot once unlocked", () => {
  const [a, b] = oneStrikerPerClub
  const { container } = render(<PlayerFigure slots={{ ...empty, passe: one(a) }} />)
  expect(filled(container, 'standingFoot')).toBe('true')
  expect(paints(container, 'standingFoot', 'sock')).toEqual([clubOf(a).primary])
  expect(paints(container, 'standingFoot', 'boot')).toEqual([]) // nothing painted over the black boot
  expect(paints(container, 'kickingFoot', 'sock')).toEqual([HATCH])
  expect(paints(container, 'kickingFoot', 'boot')).toEqual([HATCH])

  const { container: c2 } = render(<PlayerFigure slots={{ ...empty, remate: one(b) }} />)
  expect(paints(c2, 'kickingFoot', 'sock')).toEqual([clubOf(b).primary])
  expect(paints(c2, 'kickingFoot', 'boot')).toEqual([])
})
