import { initial, legal, play, score, type Move, displaced, continuity } from '../src/game.ts'
import type { Table } from '../src/cards.ts'

export function sample(t: Table, path: Move[], limit: number, ops: Record<string, number> = {}) {
  let s = initial(t),
    peak = 0
  const count = (k: string) => (ops[k] = (ops[k] ?? 0) + 1)
  for (const m of path) {
    if (score(t, s) >= limit) break
    count(m[0])
    if (m[0] === 'whole') {
      if (displaced(t, s, m) !== undefined) count('replacements')
      if (continuity(t, s, m)) count('continuations')
    }
    s = play(t, s, m)
    if (s.unclaimed.length >= 10) break
    peak = Math.max(peak, score(t, s))
  }
  return peak
}
export function stripped(t: Table): Table {
  return { ...t, deck: t.deck.map((c) => ({ ...c, power: null, extra: [] })) }
}
export function qualifies(t: Table, path: Move[], low: number) {
  const blank = stripped(t)
  let s = initial(blank)
  for (const m of path) {
    if (!legal(blank, s).some((x) => x.join() === m.join())) break
    s = play(blank, s, m)
    if (s.unclaimed.length >= 10) break
    if (score(blank, s) >= low) return false
  }
  return true
}
