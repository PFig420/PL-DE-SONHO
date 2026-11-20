import { strikers } from '../data/strikers'
import type { SeasonLine } from '../sim/types'
import { raceRows } from './seasonImage'
import { canShareImages, shareImage } from './shareImage'

const line = (name: string, goals: number, isUser = false): SeasonLine =>
  ({ strikerId: 0, name, club: strikers[0].club, isUser, goals }) as SeasonLine

describe('raceRows', () => {
  const others = Array.from({ length: 8 }, (_, i) => line(`S${i}`, 20 - i))

  it('is the top 5, plus the built striker with his real place when he is lower', () => {
    const ranking = [...others.slice(0, 6), line('Eu', 3, true), ...others.slice(6)]
    const rows = raceRows(ranking)
    expect(rows.map((r) => r.place)).toEqual([1, 2, 3, 4, 5, 7])
    expect(rows.at(-1)!.line.isUser).toBe(true)
  })

  it('has no extra row when he is in the top 5', () => {
    const ranking = [others[0], line('Eu', 19, true), ...others.slice(1)]
    expect(raceRows(ranking)).toHaveLength(5)
  })
})

describe('sharing', () => {
  it("doesn't offer sharing where the browser can't share files", () => {
    expect(canShareImages()).toBe(false) // jsdom has no navigator.canShare
  })

  it('treats closing the share sheet as fine, and other errors as failures', async () => {
    const blob = new Blob(['png'])
    const share = vi.fn()
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })

    share.mockRejectedValueOnce(new DOMException('closed', 'AbortError'))
    await expect(shareImage(blob, 'a.png', 'x')).resolves.toBeUndefined()

    share.mockRejectedValueOnce(new Error('denied'))
    await expect(shareImage(blob, 'a.png', 'x')).rejects.toThrow('denied')
    expect(share.mock.calls[0][0].files[0].name).toBe('a.png')
  })
})
