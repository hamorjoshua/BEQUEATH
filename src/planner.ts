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
  canRelay,
  distribution,
  intact as canPass,
  displaced,
  figure,
  dying,
  gain,
  inherited,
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
  if (t.edition === 3 || t.edition === 4) return succession(t, s, r)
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

// Compare what can actually pass next, including forced deaths. For
// household actions, measure whether they open an intact route for a
// large holding. All lookahead ends before the first concealed arrival.
function succession(t: Table, s: State, r: () => number) {
  const moves = legal(t, s)
  if (moves.length === 1) return moves[0]!
  if (s.preview) return moves[0]!
  const budget = 10 - s.unclaimed.length
  const penalty = budget < 3 ? 2.5 : budget < 5 ? 1.35 : 0.8
  const loss = (state: State, m: Move) =>
    Number((m[0] === 'split' && m[4] !== -1) || displaced(t, state, m) !== undefined)
  const offerings: { m: Move; v: number }[] = []
  const activity: { m: Move; v: number }[] = []
  const position = (state: State) => {
    let capacity = 0
    for (const f of state.house) {
      const intact = state.house.some((h) => f !== h && h.uses > 0 && canPass(t, f, h))
      const flexible = f.traits.some((id) =>
        inherited(t, id).some((c) => c.preserve || c.replacement === 'give')
      )
      const recovery = f.traits.some((id) => inherited(t, id).some((c) => c.action === 'recover'))

      capacity = Math.max(
        capacity,
        f.traits.length * (intact ? 1.25 : 0.67) + (flexible ? 1.5 : 0) + (recovery ? 0.7 : 0)
      )
    }
    return capacity
  }
  const start = position(s)
  for (const m of moves) {
    if (m[0] === 'whole' || m[0] === 'split') {
      const cost = loss(s, m)
      if (cost >= budget) continue
      const v = gain(t, s, m) - penalty * cost + (s.house[0]!.id === m[1] ? 0.55 : 0)
      offerings.push({ m, v: v + 1.1 * (r() - r()) })
    } else {
      let v = 0
      switch (m[0]) {
        case 'foster':
          v = s.house.length < 3 ? 5.5 : 1.5
          break
        case 'recover':
          v = budget < 4 ? 8.7 : 5.5
          break
        case 'end':
          v = s.house.length < 3 && s.cradle.length ? 8 : 1
          break
        case 'endow':
          if (t.edition !== 4) continue
          // Endow opens an extra place for a slip at the next transfer.
          v = (position(play(t, s, m)) - start) * 1.7 - 1.2
          break
        case 'gift':
        case 'claim':
        case 'exchange':
        case 'promote': {
          const after = play(t, s, m)
          const delta = position(after) - start
          v = delta * 1.7 - 1.2
          if (m[0] === 'promote') {
            const next = after.house[0]!
            if (next.uses === 1 && s.bequeathed) v += Math.min(4, next.traits.length)
          } else if (m[0] === 'exchange' && inherited(t, m[3]).length) v += 0.35
          break
        }
        case 'renounce':
          v = budget <= 2 ? -20 : position(play(t, s, m)) - start - 2.1
          break
        case 'marry':
        case 'look':
        case 'unclaimed':
        case 'choose':
          continue
      }
      activity.push({ m, v: v + 1.3 * (r() - r()) })
    }
  }
  offerings.sort((a, b) => b.v - a.v)
  activity.sort((a, b) => b.v - a.v)
  let winner = activity[0]?.m ?? moves[0]!,
    best = activity[0]?.v ?? -Infinity
  for (const candidate of offerings.slice(0, 6)) {
    let x = play(t, s, candidate.m)
    if (
      x.bequeathed &&
      !dying(x) &&
      x.cradle.length &&
      t.deck[x.cradle[0]!] &&
      !x.house.some((f) => canRelay(t, x, f))
    )
      x = play(t, x, ['end'])
    let next = 0
    if (x.house.length >= 2)
      for (const m of legal(t, x)) {
        if (m[0] !== 'whole' && m[0] !== 'split') continue
        const cost = loss(x, m)
        if (cost + x.unclaimed.length < 10) next = Math.max(next, gain(t, x, m) - cost * penalty)
      }
    // Prefer passing intact and preserving the ability to pass on again.
    const rights = distribution(s, candidate.m).reduce((best, row) => {
      if (row.to === null) return best
      const recipient = figure(x, row.to)
      const carries = recipient.traits.some((id) =>
        inherited(t, id).some((c) => c.replacement === 'give' || c.preserve)
      )
      return Math.max(best, carries ? recipient.traits.length : 0)
    }, 0)
    const v =
      candidate.v +
      rights * 0.28 +
      0.76 * next +
      (position(x) - start) * 0.23 -
      (x.house.length < 2 && x.cradle.length ? 6 : 0)
    if (v > best) {
      best = v
      winner = candidate.m
    }
  }
  return winner
}
