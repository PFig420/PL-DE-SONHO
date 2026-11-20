import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { strikers } from '../../data/strikers'
import { initialState } from '../../game/reducer'
import { Pitch } from './Pitch'

describe('Pitch callouts', () => {
  it('shows the FÍSICO boxes first and the TÉCNICO boxes after the tab is clicked', async () => {
    const user = userEvent.setup()
    render(<Pitch slots={initialState().slots} />)
    const boxes = () => within(screen.getByTestId('callouts'))

    expect(boxes().getByText('Físico')).toBeInTheDocument()
    expect(boxes().getByText('Velocidade')).toBeInTheDocument()
    expect(boxes().getByText('Jogo Aéreo')).toBeInTheDocument()
    expect(boxes().queryByText('Remate')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'TÉCNICO' }))
    for (const label of ['Faro de Golo', 'Passe', 'Remate', 'Drible']) {
      expect(boxes().getByText(label)).toBeInTheDocument()
    }
    expect(boxes().queryByText('Físico')).not.toBeInTheDocument()
  })

  it('shows the assigned striker in the box, and draws one line per visible box', () => {
    const striker = strikers[0]
    const slots = { ...initialState().slots, fisico: { strikerId: striker.id, value: 5 } }
    const { container } = render(<Pitch slots={slots} />)
    expect(within(screen.getByTestId('callouts')).getByText(striker.name)).toBeInTheDocument()
    expect(container.querySelectorAll('[data-callout-line]')).toHaveLength(3)
  })
})
