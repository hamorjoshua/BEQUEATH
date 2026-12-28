import { trait } from './cards.ts'
import {
  initial,
  play,
  legal,
  score,
  outcome,
  type Move,
  type State,
  overlaps,
  displaced,
  figure,
  dying,
  gain,
} from './game.ts'
import type { Table } from './cards.ts'
import { random } from './stock.ts'
import { visible } from './previous.ts'

// Only this loop has the unexposed cards. The policy gets a fresh projection
// on each decision. It does not receive the seed, guide or target.
export function plan(t: Table, policy: number | null) {
  // A null policy removes all random variation for the deterministic check.
  const r = policy === null ? () => 0.5 : random(policy)
  let state = initial(t),
    peak = 0
  const moves: Move[] = []
  while (outcome(t, state) === 'playing') {
    const open = visible(t, state)
    const m = choose({ ...open, target: Infinity }, state, r)
    if (!m || moves.length > 240) throw Error('Unresolved decision')
    state = play(t, state, m)
    moves.push(m)
    if (state.unclaimed.length < 10) peak = Math.max(peak, score(t, state))
  }
  return { moves, peak }
}
// Compare intact and divided successions, including the best next estate
// the household can actually carry. Never seat a hidden figure in a trial.
export function choose(t: Table, s: State, r: () => number) {
  const moves = legal(t, s)
  if (moves.length === 1) return moves[0]!
  if (s.preview) return moves[Math.floor(r() * moves.length)]!
  const budget = 10 - s.unclaimed.length
  const loss = (x: State, m: Move) => (m[0] === 'split' || displaced(t, x, m) !== undefined ? 1 : 0)
  const candidates: { m: Move; v: number }[] = []
  let alternative: Move | undefined,
    alt = -Infinity
  for (const m of moves) {
    if (m[0] === 'whole' || m[0] === 'split') {
      const penalty = loss(s, m)
      if (penalty >= budget) continue
      const v =
        gain(t, s, m) -
        penalty * (budget <= 3 ? 2.3 : 0.65) +
        (m[1] === s.house[0]!.id ? 0.5 : 0) +
        1.6 * (r() - r())
      candidates.push({ m, v })
      continue
    }
    let v =
      m[0] === 'end'
        ? s.house.length < 3 && s.cradle.length
          ? 7
          : 1.3
        : m[0] === 'foster'
          ? 4.8
          : m[0] === 'recover'
            ? budget <= 3
              ? 9
              : 5.9
            : m[0] === 'unclaimed'
              ? -12
              : -2
    if (m[0] === 'renounce' && budget > 1) {
      // Dropping a duplicate is worth considering if it opens a whole transfer.
      const f = figure(s, m[1])
      if (
        f.traits.length > 2 &&
        s.house.some(
          (h) =>
            h !== f && overlaps(t, f, h).length === 2 && h.traits.some((k) => trait(t, k) === trait(t, m[2]))
        )
      )
        v = -0.6
    }
    if (m[0] === 'gift') v = -1.5
    if (m[0] === 'marry') v = -1.4
    v += 1.9 * (r() - r())
    if (v > alt) {
      alt = v
      alternative = m
    }
  }
  candidates.sort((a, b) => b.v - a.v)
  let best = alt,
    winner = alternative
  for (const c of candidates.slice(0, 5)) {
    let x = play(t, s, c.m)
    if (x.bequeathed && !dying(x) && x.cradle.length && t.deck[x.cradle[0]!]) x = play(t, x, ['end'])
    let next = 0
    if (x.house.length >= 2) {
      for (const m of legal(t, x)) {
        if ((m[0] === 'whole' || m[0] === 'split') && loss(x, m) + x.unclaimed.length < 10)
          next = Math.max(next, gain(t, x, m) - loss(x, m))
      }
    }
    const v = c.v + 0.68 * next - (x.house.length < 2 && x.cradle.length ? 5 : 0)
    if (v > best) {
      winner = c.m
      best = v
    }
  }
  return winner ?? moves[0]!
}
