import { figure, gain, initial, play, score, outcome, legal, type Move, type State } from './game.ts'
import type { Table } from './cards.ts'
import { random } from './stock.ts'
import { trait } from './cards.ts'
// The decision function only receives a projection of the public board.
// The engine alone advances the actual stack when a move reveals cards.
export function previous(t: Table, policy: number) {
  const r = random(policy)
  const moves: Move[] = []
  let s = initial(t),
    peak = 0
  while (outcome(t, s) === 'playing') {
    const open = visible(t, s)
    const choices = legal(open, s)
    let best = -Infinity,
      winner: Move | undefined
    for (const m of choices) {
      const v = priority(open, s, m) + noise * (r() + r() - 1)
      if (v > best) {
        best = v
        winner = m
      }
    }
    if (!winner || moves.length > 240) throw Error('Unresolved decision')
    moves.push(winner)
    s = play(t, s, winner)
    // Losing the tenth trait takes precedence over a simultaneous win.
    if (s.unclaimed.length < 10) peak = Math.max(peak, score(t, s))
  }
  return { moves, peak }
}
export function visible(t: Table, s: State): Table {
  const hidden = new Set(s.cradle.slice(Math.max(2, s.preview)))
  const deck: Table['deck'] = []
  for (let i = 0; i < t.deck.length; i++) if (!hidden.has(i)) deck[i] = t.deck[i]!
  return { ...t, deck }
}
function priority(t: Table, s: State, m: Move) {
  if (m[0] === 'whole' || m[0] === 'split') {
    const f = figure(s, m[1])
    let val = gain(t, s, m) + 1
    if (f === s.house[0]) val += 0.6
    if (m[0] === 'whole') {
      const heir = figure(s, m[2])
      const held = [...f.traits, ...heir.traits].map((id) => trait(t, id))
      if (s.house.some((a) => a !== f && a !== heir && a.traits.every((id) => !held.includes(trait(t, id)))))
        val += 2.5
      if (heir.uses === 1) val += 0.7
    } else {
      const [, , a, b, , mask] = m
      const left = f.traits.filter((_, i) => mask & (1 << i)).length
      const right = f.traits.length - left - 1
      val +=
        0.29 * Math.abs(left - right) +
        (figure(s, a).uses === 1 ? left * 0.25 : 0) +
        (figure(s, b).uses === 1 ? right * 0.25 : 0)
    }
    return val
  }
  if (m[0] === 'end') return s.house.length >= 5 ? -1 : s.house.length < 3 ? 6.2 : 2.7
  if (m[0] === 'look') return -2
  if (m[0] === 'choose') return 0
  if (m[0] === 'recover') return 5
  if (m[0] === 'foster') return 4.7
  if (m[0] === 'gift') return 0.2
  if (m[0] === 'marry') return -1.1
  if (m[0] === 'endow') return -0.8
  if (m[0] === 'renounce') return -2
  return -6
}
const noise = 2.3
