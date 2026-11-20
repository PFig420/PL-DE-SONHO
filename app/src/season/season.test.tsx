import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useReducer } from 'react'
import App from '../App'
import { SeasonView, ROUND_MS } from '../components/SeasonView/SeasonView'
import { CLUB_INFO } from '../data/clubs'
import { strikers } from '../data/strikers'
import { mulberry32 } from '../game/rng'
import { pt } from '../i18n/pt'
import { simulateSeason } from '../sim/season'
import { flatRatings } from '../sim/testLeague'
import type { SeasonResult } from '../sim/types'
import { ATTRIBUTE_KEYS } from '../data/attributes'
import type { Slots } from '../game/overall'
import { drawSeasonImage } from '../share/seasonImage'
import { downloadImage } from '../share/shareImage'
import { initialSeasonState, seasonReducer, type SeasonState } from './seasonReducer'

// The image is drawn on a canvas, which jsdom doesn't have: replace the drawing, keep the wiring.
vi.mock('../share/seasonImage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../share/seasonImage')>()),
  drawSeasonImage: vi.fn(async () => ({}) as HTMLCanvasElement),
  canvasToPng: vi.fn(async () => new Blob(['png'], { type: 'image/png' })),
}))
vi.mock('../share/shareImage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../share/shareImage')>()),
  downloadImage: vi.fn(),
}))

const makeResult = (seed: number): SeasonResult =>
  simulateSeason({
    userName: pt.userStriker,
    userRatings: flatRatings(7),
    userClub: CLUB_INFO[3].name,
    strikers,
    clubs: CLUB_INFO.map((c) => ({ name: c.name, forca: c.forca })),
    rng: mulberry32(seed),
  })
const result = makeResult(1)
// jsdom has no object URLs (the pop-up shows the image through one)
URL.createObjectURL = vi.fn(() => 'blob:season-image')
URL.revokeObjectURL = vi.fn()

const fullBuild = Object.fromEntries(
  ATTRIBUTE_KEYS.map((k, i) => [k, { strikerId: strikers[i].id, value: 7 }]),
) as Slots

describe('seasonReducer', () => {
  const opened = seasonReducer(initialSeasonState(), { type: 'START', result })
  const started = seasonReducer(opened, { type: 'BEGIN', skipPlayback: false })

  it('opens waiting for COMEÇAR ÉPOCA, then plays the rounds one by one', () => {
    expect(opened).toMatchObject({ phase: 'ready', roundsShown: 0 })
    expect(seasonReducer(opened, { type: 'TICK' })).toBe(opened) // nothing plays before the button
    expect(started).toMatchObject({ phase: 'playing', roundsShown: 0 })
    let s: SeasonState = started
    for (let i = 1; i <= 34; i++) {
      s = seasonReducer(s, { type: 'TICK' })
      expect(s.roundsShown).toBe(i)
    }
    expect(s.phase).toBe('done')
    expect(seasonReducer(s, { type: 'TICK' })).toBe(s)
  })

  it('skips to the end with SKIP, or with reduced motion when COMEÇAR ÉPOCA is pressed', () => {
    expect(seasonReducer(started, { type: 'SKIP' })).toMatchObject({ phase: 'done', roundsShown: 34 })
    expect(seasonReducer(opened, { type: 'BEGIN', skipPlayback: true })).toMatchObject({ phase: 'done', roundsShown: 34 })
  })

  it('starts only from idle, begins only once, and closes', () => {
    expect(seasonReducer(opened, { type: 'START', result: makeResult(2) })).toBe(opened)
    expect(seasonReducer(started, { type: 'BEGIN', skipPlayback: false })).toBe(started)
    const done = seasonReducer(started, { type: 'SKIP' })
    expect(seasonReducer(done, { type: 'START', result: makeResult(2) })).toBe(done)
    expect(seasonReducer(done, { type: 'SKIP' })).toBe(done)
    expect(seasonReducer(done, { type: 'CLOSE' })).toEqual(initialSeasonState())
  })
})

function Harness({ season }: { season: SeasonResult }) {
  const [state, dispatch] = useReducer(seasonReducer, undefined, () =>
    seasonReducer(initialSeasonState(), { type: 'START', result: season }),
  )
  return <SeasonView state={state} dispatch={dispatch} slots={fullBuild} onPlayAgain={() => {}} />
}

describe('SeasonView playback', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const counters = () => ({
    matches: Number(screen.getByTestId('count-matches').textContent),
    goals: Number(screen.getByTestId('count-goals').textContent),
    assists: Number(screen.getByTestId('count-assists').textContent),
  })

  const begin = () => act(() => screen.getByRole('button', { name: pt.seasonBegin }).click())

  it('waits for COMEÇAR ÉPOCA, then reveals one jornada at a time and ends on the season totals', () => {
    render(<Harness season={result} />)
    expect(screen.getByText(pt.round(0, 34))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: pt.seasonBegin })).toHaveFocus()
    act(() => vi.advanceTimersByTime(ROUND_MS * 5))
    expect(screen.getByText(pt.round(0, 34))).toBeInTheDocument() // nothing plays yet
    expect(screen.queryByRole('button', { name: pt.skip })).not.toBeInTheDocument()

    begin()
    expect(screen.queryByRole('button', { name: pt.seasonBegin })).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(ROUND_MS * 10))
    expect(screen.getByText(pt.round(10, 34))).toBeInTheDocument()
    expect(counters().matches).toBeLessThanOrEqual(10)

    act(() => vi.advanceTimersByTime(ROUND_MS * 24))
    expect(screen.getByText(pt.round(34, 34))).toBeInTheDocument()
    const { userLine } = result
    expect(counters()).toEqual({ matches: userLine.matches, goals: userLine.goals, assists: userLine.assists })
    // the image pop-up opens over the final card; closing it leaves JOGAR OUTRA VEZ focused
    expect(screen.getByRole('dialog', { name: pt.shareDialogTitle })).toBeInTheDocument()
    act(() => screen.getByRole('button', { name: pt.closeResult }).click())
    expect(screen.queryByRole('dialog', { name: pt.shareDialogTitle })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: pt.playAgain })).toHaveFocus()
    // the log shows one row per jornada of the user's club
    expect(within(screen.getByRole('region', { name: pt.matchLog })).getAllByRole('listitem')).toHaveLength(34)
  })

  it('shows the built striker in his kit with his build, under the club band', () => {
    render(<Harness season={result} />)
    const season = screen.getByRole('dialog', { name: pt.seasonTitle })
    const figure = within(season).getByRole('img', { name: pt.figureLabel })
    // the build is complete, so every garment is unlocked
    expect(figure.querySelectorAll('[data-filled="true"]')).toHaveLength(4)
    const band = within(season).getByText(result.club, { selector: 'div' })
    expect(band.compareDocumentPosition(figure) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    // beside it, the build: overall and each attribute with the striker it came from
    const build = within(season).getByRole('region', { name: pt.buildSummary })
    expect(within(build).getByText('7.0')).toBeInTheDocument() // every slot is a 7
    expect(within(build).getAllByRole('listitem')).toHaveLength(7)
    for (const k of ATTRIBUTE_KEYS) {
      expect(within(build).getByText(strikers.find((st) => st.id === fullBuild[k]!.strikerId)!.name)).toBeInTheDocument()
    }
  })

  it('SALTAR jumps to the end', () => {
    render(<Harness season={result} />)
    begin()
    act(() => screen.getByRole('button', { name: pt.skip }).click())
    expect(screen.getByText(pt.round(34, 34))).toBeInTheDocument()
    expect(counters().goals).toBe(result.userLine.goals)
    expect(screen.queryByRole('button', { name: pt.skip })).not.toBeInTheDocument()
  })

  it('pops up the season image at the end, and saves it', async () => {
    render(<Harness season={result} />)
    begin()
    await act(async () => screen.getByRole('button', { name: pt.skip }).click())

    const dialog = screen.getByRole('dialog', { name: pt.shareDialogTitle })
    expect(within(dialog).getByRole('img', { name: pt.shareImageAlt })).toHaveAttribute('src', 'blob:season-image')
    expect(within(dialog).getByRole('button', { name: pt.closeResult })).toHaveFocus()
    act(() => within(dialog).getByRole('button', { name: pt.shareDownload }).click())

    expect(drawSeasonImage).toHaveBeenCalledWith(
      expect.objectContaining({ slots: fullBuild, line: result.userLine, club: expect.objectContaining({ name: result.club }) }),
      expect.anything(),
    )
    const place = result.scorers.findIndex((l) => l.isUser) + 1
    expect(vi.mocked(drawSeasonImage).mock.lastCall![0].place).toBe(place)
    expect(downloadImage).toHaveBeenCalledWith(expect.any(Blob), pt.shareFileName)
    // jsdom can't share files, so there's no PARTILHAR button
    expect(screen.queryByRole('button', { name: pt.shareShare })).not.toBeInTheDocument()

    // closed, then reopened from the card without drawing it again
    const draws = vi.mocked(drawSeasonImage).mock.calls.length
    act(() => within(dialog).getByRole('button', { name: pt.closeResult }).click())
    act(() => screen.getByRole('button', { name: pt.shareView }).click())
    expect(screen.getByRole('img', { name: pt.shareImageAlt })).toBeInTheDocument()
    expect(vi.mocked(drawSeasonImage).mock.calls.length).toBe(draws)
  })

  it('says so when the image can\'t be made', async () => {
    vi.mocked(drawSeasonImage).mockRejectedValueOnce(new Error('no canvas'))
    render(<Harness season={result} />)
    begin()
    await act(async () => screen.getByRole('button', { name: pt.skip }).click())
    expect(screen.getByRole('alert')).toHaveTextContent(pt.shareError)
    expect(screen.getByRole('button', { name: pt.shareDownload })).toBeDisabled()
  })

  it('shows the user in the scorer race even outside the top 5', () => {
    render(<Harness season={result} />)
    begin()
    act(() => screen.getByRole('button', { name: pt.skip }).click())
    const race = screen.getByRole('region', { name: pt.topScorers })
    expect(within(race).getByText(pt.userStriker)).toBeInTheDocument()
  })
})

describe('full flow (reduced motion)', () => {
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
  })

  // Builds a striker with the keyboard; ends on the result screen.
  async function build(user: ReturnType<typeof userEvent.setup>) {
    for (let i = 0; i < 7; i++) {
      screen.getByRole('button', { name: pt.spin }).focus()
      await user.keyboard('{Enter}')
      await screen.findByText(/Escolhe um atributo para/, undefined, { timeout: 3000 })
      await user.keyboard('{Enter}') // focus is on the first empty attribute
    }
  }
  const clubBand = () => within(screen.getByRole('dialog', { name: pt.seasonTitle })).getByText(
    (_, el) => el?.tagName === 'DIV' && CLUB_INFO.some((c) => c.name === el.textContent),
  )

  it('build → SIMULAR ÉPOCA → RODAR (spin) → COMEÇAR ÉPOCA → play again, with the keyboard', async () => {
    const user = userEvent.setup()
    render(<App rng={mulberry32(5)} />)
    await build(user)

    // the result opens with SIMULAR ÉPOCA focused; it opens the club pop-up on RODAR
    expect(screen.getByRole('button', { name: pt.simulateSeason })).toHaveFocus()
    await user.keyboard('{Enter}')
    const chooser = screen.getByRole('dialog', { name: pt.chooserTitle })
    expect(within(chooser).getByRole('button', { name: pt.chooserSpinMode })).toHaveAttribute('aria-pressed', 'true')
    expect(within(chooser).getByRole('region', { name: pt.seasonClubReel })).toBeInTheDocument()
    // no way out without a club
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog', { name: pt.chooserTitle })).toBeInTheDocument()

    // the spin button is focused; the wheel spins, lands, and the season starts at that club
    expect(within(chooser).getByRole('button', { name: pt.chooserSpin })).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByRole('dialog', { name: pt.seasonTitle }, { timeout: 3000 })
    expect(screen.queryByRole('dialog', { name: pt.chooserTitle })).not.toBeInTheDocument()
    expect(clubBand()).toBeInTheDocument()

    // the season waits for COMEÇAR ÉPOCA (focused); with reduced motion it then goes straight to the end
    expect(screen.getByText(pt.round(0, 34))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: pt.seasonBegin })).toHaveFocus()
    await user.keyboard('{Enter}')

    // the image pops up; Escape closes it onto JOGAR OUTRA VEZ
    await screen.findByRole('dialog', { name: pt.shareDialogTitle }, { timeout: 3000 })
    expect(screen.getByText(pt.round(34, 34))).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: pt.playAgain })).toHaveFocus()
    expect(screen.queryByRole('button', { name: /NOVA ÉPOCA/ })).not.toBeInTheDocument()

    await user.keyboard('{Enter}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText(pt.slotsRemaining(7))).toBeInTheDocument()
  }, 30000)

  it('ESCOLHER: the season is played at the club the player clicks', async () => {
    const user = userEvent.setup()
    render(<App rng={mulberry32(11)} />)
    await build(user)

    await user.click(screen.getByRole('button', { name: pt.simulateSeason }))
    const chooser = screen.getByRole('dialog', { name: pt.chooserTitle })
    await user.click(within(chooser).getByRole('button', { name: pt.chooserPickMode }))
    expect(within(chooser).queryByRole('region', { name: pt.seasonClubReel })).not.toBeInTheDocument()
    await user.click(within(chooser).getByRole('button', { name: /Rio Ave/ }))

    expect(screen.queryByRole('dialog', { name: pt.chooserTitle })).not.toBeInTheDocument()
    expect(clubBand()).toHaveTextContent('Rio Ave')
  }, 30000)
})
