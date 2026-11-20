import { act, render, screen } from '@testing-library/react'
import { Reel, type ReelItem } from './Reel'

const items: ReelItem[] = ['A', 'B', 'C', 'D'].map((label) => ({ key: label, label }))
const drift = () => screen.getByTestId('reel-drift')
const strip = () => drift().querySelector('ol')!

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

const props = { title: 'Reel', items, targetIndex: null, spinning: false, durationMs: 1000, onStopped: () => {} }

describe('idle spin', () => {
  beforeEach(() => mockReducedMotion(false))

  it('turns slowly while idle, from the moment the reel appears', () => {
    render(<Reel {...props} idle />)
    expect(drift().className).toMatch(/drifting/)
    expect(strip().style.visibility).toBe('visible')
    // one full copy of the list per loop: 4 rows, at 1.5 s per row
    expect(drift().style.getPropertyValue('--drift-duration')).toBe('6000ms')
  })

  it("doesn't turn when not idle (and shows nothing before the first result)", () => {
    render(<Reel {...props} idle={false} />)
    expect(drift().className).not.toMatch(/drifting/)
    expect(strip().style.visibility).toBe('hidden')
  })

  it("doesn't turn with reduced motion", () => {
    mockReducedMotion(true)
    render(<Reel {...props} idle />)
    expect(drift().className).not.toMatch(/drifting/)
  })

  it('stops for a spin, starts it from where the idle spin got to, and resumes afterwards', () => {
    vi.useFakeTimers()
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000)
    const onStopped = vi.fn()
    const { rerender } = render(<Reel {...props} onStopped={onStopped} idle />)

    // 3 s of idle spin = 2 rows. Record every style the strip goes through: the spin must start
    // 2 rows past the rest position (rest = row 4, the middle row is 2, rows are 44 px), not at rest.
    now.mockReturnValue(4000)
    const observer = new MutationObserver(() => {})
    observer.observe(strip(), { attributes: true, attributeFilter: ['style'], attributeOldValue: true })
    rerender(<Reel {...props} onStopped={onStopped} targetIndex={2} spinning idle={false} />)
    const styles = [...observer.takeRecords().map((r) => r.oldValue ?? ''), strip().getAttribute('style') ?? '']
    observer.disconnect()
    expect(styles.some((st) => st.includes('translateY(-176px)') && st.includes('transition: none'))).toBe(true)
    // ...then travels to the result, several loops further down (copy 6, item 2 → row 26)
    expect(strip().style.transform).toBe('translateY(-1056px)')
    expect(strip().style.transition).toMatch(/transform 1000ms/)
    expect(drift().className).not.toMatch(/drifting/)

    act(() => vi.advanceTimersByTime(1100))
    expect(onStopped).toHaveBeenCalledTimes(1)
    rerender(<Reel {...props} onStopped={onStopped} targetIndex={2} spinning={false} idle />)
    expect(drift().className).toMatch(/drifting/)
    vi.useRealTimers()
    now.mockRestore()
  })
})
