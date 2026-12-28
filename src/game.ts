import { clauses, trait, take, type Table, type Face } from './cards.ts'
export type Move =
  | ['whole', number, number]
  | ['endow' | 'renounce' | 'recover', number, number]
  | ['split', donor: number, left: number, right: number, lostIndex: number, leftMask: number]
  | ['unclaimed', number]
  | ['look' | 'choose' | 'foster', number]
  | ['marry', number, number, number, number]
  | ['gift', number, number, number]
  | ['end']
export type Deal = { deck: Face[]; target: number; guide: Move[] }
export type Figure = { id: number; uses: number; traits: number[]; acted: boolean }
export type Descent = { from: number; to: number | null; traits: number[]; turn: number }
export interface State {
  house: Figure[]
  cradle: number[]
  unclaimed: number[]
  lineage: Descent[]
  finished: number[]
  renown: number
  turn: number
  aging: boolean
  married: boolean
  bequeathed: boolean
  renounced: boolean
  preview: number
}
function seat(t: Table, id: number): Figure {
  // Tokens retain a permanent identity through every exchange or inheritance.
  return { id, uses: t.deck[id]!.value, traits: [2 * id, 2 * id + 1], acted: false }
}
export function initial(t: Table): State {
  return {
    house: t.deck.slice(0, 4).map((c) => seat(t, c.id)),
    cradle: t.deck.slice(4).map((c) => c.id),
    unclaimed: [],
    lineage: [],
    finished: [],
    renown: 0,
    turn: 1,
    aging: false,
    married: false,
    bequeathed: false,
    renounced: false,
    preview: 0,
  }
}
export const score = (_t: Table, s: State) => s.renown
export function outcome(t: Table, s: State) {
  if (s.unclaimed.length >= 10) return 'lost'
  if (s.renown >= t.target) return 'won'
  return s.house.length + s.cradle.length < 2 ? 'lost' : 'playing'
}
export const figure = (s: State, id: number) => s.house.find((f) => f.id === id)!
export const dying = (s: State) => s.house.find((f) => !f.uses)
const accepts = (t: Table, f: Figure, id: number) =>
  !f.traits.some((token) => trait(t, token) === trait(t, id))
function estates(t: Table, s: State, donor: Figure, moves: Move[]) {
  const heirs = s.house.filter((f) => f !== donor && f.uses > 0)
  const count = moves.length
  for (const h of heirs)
    if (donor.traits.every((token) => accepts(t, h, token))) moves.push(['whole', donor.id, h.id])
  // Each bit corresponds to a position in the estate. At most ten traits
  // can coexist. Only branch over traits that either heir could accept.
  if (donor.traits.length >= 3)
    for (const [index, a] of heirs.entries())
      for (const b of heirs.slice(index + 1)) {
        let left = 0,
          right = 0
        donor.traits.forEach((token, i) => {
          if (accepts(t, a, token)) left |= 1 << i
          if (accepts(t, b, token)) right |= 1 << i
        })
        const full = (1 << donor.traits.length) - 1
        for (const lost of donor.traits.keys()) {
          const pass = full ^ (1 << lost)
          if (pass & ~(left | right)) continue
          const required = pass & ~right,
            flexible = pass & right & left
          for (let bits = flexible; ; bits = (bits - 1) & flexible) {
            const share = required | bits
            if (share && share !== pass) moves.push(['split', donor.id, a.id, b.id, lost, share])
            if (!bits) break
          }
        }
      }
  if (moves.length === count) moves.push(['unclaimed', donor.id])
}
export function inherited(t: Table, id: number) {
  const c = t.deck[Math.floor(id / 2)]!
  return id % 2 === c.carrier ? clauses(c) : []
}
export function legal(t: Table, s: State): Move[] {
  if (outcome(t, s) !== 'playing') return []
  if (s.preview) return s.cradle.slice(0, s.preview).map((_, i) => ['choose', i])
  const moves: Move[] = [],
    forced = dying(s)
  if (forced) {
    estates(t, s, forced, moves)
    return moves
  }
  for (const f of s.house) {
    if (!s.bequeathed) estates(t, s, f, moves)
    if (!s.renounced && s.renown > 0 && f.traits.length > 1)
      for (const token of f.traits) moves.push(['renounce', f.id, token])
    if (f.acted) continue
    if (s.cradle.length > 1 && f.traits.length > 1) moves.push(['look', f.id])
    const actions = new Set(f.traits.flatMap((id) => inherited(t, id).map((c) => c.action)))
    if (actions.has('gift') && f.traits.length > 1)
      for (const other of s.house)
        if (other !== f)
          for (const token of f.traits)
            if (accepts(t, other, token)) moves.push(['gift', f.id, other.id, token])
    if (actions.has('recover'))
      for (const token of s.unclaimed) if (accepts(t, f, token)) moves.push(['recover', f.id, token])
    if (actions.has('foster') && s.cradle.length && s.house.length < 5) moves.push(['foster', f.id])
    if (actions.has('endow'))
      for (const other of s.house) if (f !== other) moves.push(['endow', f.id, other.id])
    if (!s.married)
      for (const other of s.house)
        if (other.id > f.id && !other.acted)
          for (const a of f.traits)
            for (const b of other.traits)
              if (accepts(t, other, a) && accepts(t, f, b)) moves.push(['marry', f.id, other.id, a, b])
  }
  moves.push(['end'])
  return moves
}

// The preview, scoring, animation and persistent family history all use
// this same partition. Tokens have their original identities in every zone.
export function distribution(s: State, m: Move): Descent[] {
  if (m[0] !== 'whole' && m[0] !== 'split' && m[0] !== 'unclaimed') return []
  const from = m[1],
    estate = figure(s, from).traits
  const row = (to: number | null, traits: number[]): Descent => ({ from, to, traits, turn: s.turn })
  if (m[0] !== 'split') return [row(m[0] === 'whole' ? m[2] : null, [...estate])]
  const [, , a, b, lost, mask] = m
  return [
    row(
      a,
      estate.filter((_, i) => i !== lost && mask & (1 << i))
    ),
    row(
      b,
      estate.filter((_, i) => i !== lost && !(mask & (1 << i)))
    ),
    row(null, [estate[lost]!]),
  ]
}
export function gain(t: Table, s: State, m: Move) {
  const parts = distribution(s, m).filter((row) => row.to !== null)
  const total = parts.reduce((n, row) => n + row.traits.length, 0)
  let points = total
  for (const row of parts)
    for (const id of row.traits) {
      const context = {
        whole: m[0] === 'whole',
        even: m[0] === 'split' && 2 * row.traits.length === total,
        size: total,
        inherited: Math.floor(id / 2) !== row.from,
        share: row.traits.length,
        uses: figure(s, row.to!).uses,
      }
      for (const effect of inherited(t, id)) points += effect.legacy?.(context) ?? 0
    }
  return points
}
function act(f: Figure) {
  f.uses--
  f.acted = true
}
function raise(t: Table, s: State) {
  s.house.push(seat(t, s.cradle.shift()!))
}
// Complete the current action before checking for a forced succession.
// Household order breaks ties when both spouses spend their last use.
export function play(t: Table, state: State, m: Move): State {
  const s = structuredClone(state)
  switch (m[0]) {
    case 'end':
      s.aging = true
      if (s.house[0]) s.house[0].uses--
      break
    case 'choose':
      s.cradle.unshift(s.cradle.splice(m[1], 1)[0]!)
      s.preview = 0
      break
    case 'unclaimed':
    case 'whole':
    case 'split': {
      const f = figure(s, m[1])
      if (f.uses > 0) s.bequeathed = true
      s.renown += gain(t, s, m)

      for (const part of distribution(s, m)) {
        s.lineage.push(part)
        if (part.to === null) s.unclaimed.push(...part.traits)
        else figure(s, part.to).traits.push(...part.traits)
      }
      s.finished.push(take(s.house, f).id)
      break
    }
    case 'renounce':
      s.unclaimed.push(take(figure(s, m[1]).traits, m[2]))
      s.renown--
      s.renounced = true
      break
    default: {
      const f = figure(s, m[1])
      act(f)
      switch (m[0]) {
        case 'look':
          s.preview = Math.min(f.traits.length, s.cradle.length)
          break
        case 'gift':
          figure(s, m[2]).traits.push(take(f.traits, m[3]))
          break
        case 'recover':
          f.traits.push(take(s.unclaimed, m[2]))
          break
        case 'foster':
          raise(t, s)
          break
        case 'endow':
          figure(s, m[2]).uses++
          break
        case 'marry': {
          const spouse = figure(s, m[2])
          act(spouse)
          s.married = true
          f.traits.push(take(spouse.traits, m[4]))
          spouse.traits.push(take(f.traits, m[3]))
        }
      }
    }
  }
  if (s.aging && !dying(s)) {
    if (s.cradle.length && s.house.length < 5) raise(t, s)
    for (const f of s.house) f.acted = false
    s.aging = s.renounced = s.married = s.bequeathed = false
    s.turn++
  }
  return s
}
