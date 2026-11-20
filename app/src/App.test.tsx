import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { ATTRIBUTE_KEYS } from './data/attributes'
import { formatOverall } from './game/overall'
import { mulberry32 } from './game/rng'
import { attributeLabels, pt } from './i18n/pt'

beforeEach(() => {
  // Reduced motion: reels skip the loops and move in 150 ms.
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})

const spinButton = () => screen.getByRole('button', { name: pt.spin })

// Press RODAR and wait until both reels have stopped and the prompt appears.
async function spinAndWait(user: ReturnType<typeof userEvent.setup>) {
  await user.click(spinButton())
  expect(spinButton()).toBeDisabled()
  return screen.findByText(/Escolhe um atributo para/, undefined, { timeout: 3000 })
}

it('credits Wikipedia for the squads, with the licence', () => {
  render(<App rng={mulberry32(1)} />)
  const footer = screen.getByRole('contentinfo')
  expect(footer).toHaveTextContent('Plantéis: Wikipedia (CC BY-SA 4.0)')
  expect(within(footer).getByText('Built by Pedro Figueiredo')).toBeInTheDocument()
  expect(within(footer).getByRole('link', { name: 'CC BY-SA 4.0' })).toHaveAttribute(
    'href',
    'https://creativecommons.org/licenses/by-sa/4.0/',
  )
})

describe('a whole game', () => {
  it('can be played with the mouse and finishes with the overall', async () => {
    const user = userEvent.setup()
    render(<App rng={mulberry32(42)} />)
    expect(screen.getByText(pt.slotsRemaining(7))).toBeInTheDocument()

    const picked: number[] = [] // the rating shown on each button we click
    for (let i = 0; i < ATTRIBUTE_KEYS.length; i++) {
      await spinAndWait(user)
      // the empty slots are the ones still listed as buttons (label + rating)
      const row = screen.getByRole('button', { name: new RegExp(`^${attributeLabels[ATTRIBUTE_KEYS[i]]}\\s*\\d+$`, 'i') })
      picked.push(Number(row.textContent!.match(/(\d+)\s*$/)![1]))
      await user.click(row)
      expect(screen.getByText(pt.slotsRemaining(6 - i))).toBeInTheDocument()
    }

    expect(spinButton()).toBeDisabled() // finished: no more spins
    // the result screen opens with the average of the ratings we picked, and the 7 slots
    const expected = formatOverall(picked.reduce((a, b) => a + b, 0) / picked.length)
    const dialog = screen.getByRole('dialog', { name: pt.resultTitle })
    expect(within(dialog).getByText(expected)).toBeInTheDocument()
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(7)
    expect(within(dialog).getByRole('button', { name: pt.simulateSeason })).toHaveFocus()

    // closing it leaves the finished build visible; the gauge still shows the result
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(within(screen.getByText(pt.overall).parentElement!).getByText(expected)).toBeInTheDocument()
    expect(screen.getByText(pt.slotsRemaining(0))).toBeInTheDocument()
  }, 30000)

  it('JOGAR OUTRA VEZ starts a clean game', async () => {
    const user = userEvent.setup()
    render(<App rng={mulberry32(3)} />)
    for (const key of ATTRIBUTE_KEYS) {
      await spinAndWait(user)
      await user.click(screen.getByRole('button', { name: new RegExp(`^${attributeLabels[key]}\\s*\\d+$`, 'i') }))
    }
    await user.click(screen.getByRole('button', { name: pt.playAgain }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText(pt.slotsRemaining(7))).toBeInTheDocument()
    expect(spinButton()).toBeEnabled()
    expect(screen.getByText(pt.noStriker)).toBeInTheDocument()
  }, 30000)

  it('can be played with the keyboard, and RECOMEÇAR starts over', async () => {
    const user = userEvent.setup()
    render(<App rng={mulberry32(7)} />)

    spinButton().focus()
    await user.keyboard('{Enter}')
    await screen.findByText(/Escolhe um atributo para/, undefined, { timeout: 3000 })
    // focus has moved to the first empty attribute, so Enter assigns it
    expect(document.activeElement).toHaveTextContent(attributeLabels.fisico)
    await user.keyboard('{Enter}')
    expect(screen.getByText(pt.slotsRemaining(6))).toBeInTheDocument()
    // and focus is back on RODAR
    expect(spinButton()).toHaveFocus()

    await user.click(screen.getByRole('button', { name: pt.reset }))
    expect(screen.getByText(pt.slotsRemaining(7))).toBeInTheDocument()
    expect(spinButton()).toBeEnabled()
    expect(screen.getByText(pt.noStriker)).toBeInTheDocument()
  }, 15000)
})
