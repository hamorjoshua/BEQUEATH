export type Color = 'Red' | 'Blue' | 'Green' | 'Violet' | 'Gold'
export type Emblem = 'Moon' | 'Leaf' | 'Crown' | 'Star' | 'Key'
export type Trait = Color | Emblem

type Transfer = {
  whole: boolean
  even: boolean
  size: number
  inherited: boolean
  share: number
  uses: number
  donorUses: number
  eldest: boolean
}
export type Clause = {
  text: string
  action?: 'gift' | 'recover' | 'foster' | 'endow' | 'claim' | 'exchange' | 'promote'
  relay?: boolean
  preserve?: boolean
  replacement?: 'give' | 'take'
  legacy?: (c: Transfer) => number
}
// Historical text and behavior must survive an installed update.
const archive = {
  Gift: { text: 'Spend a use to give away one trait. Keep at least one.', action: 'gift' },
  Reclaim: { text: 'Spend a use to reclaim an unclaimed trait you lack.', action: 'recover' },
  Foster: { text: 'Spend a use to seat the next figure in an empty chair.', action: 'foster' },
  Endow: { text: 'Spend a use to grant another figure a use.', action: 'endow' },
  Balance: { text: '+2 when passed in an equal division.', legacy: (c) => (c.even ? 2 : 0) },
  Legacy: {
    text: '+1 when passed in a whole estate of four or more.',
    legacy: (c) => (c.whole && c.size >= 4 ? 1 : 0),
  },
  Keepsake: { text: '+2 when passed on by a later owner.', legacy: (c) => (c.inherited ? 2 : 0) },
  Dowry: {
    text: '+3 when this is the only trait its heir receives.',
    legacy: (c) => (c.share === 1 ? 3 : 0),
  },
  Vigil: { text: '+3 if the heir has one use left.', legacy: (c) => (c.uses === 1 ? 3 : 0) },
  Covenant: { text: '+2 in a split with an unequal division.', legacy: (c) => (!c.whole && !c.even ? 2 : 0) },
  Birthright: {
    text: '+6 when the heir has more uses left than the donor.',
    legacy: (c) => (c.uses > c.donorUses ? 6 : 0),
  },
  Seniority: { text: '+6 to the oldest other figure with a use left.', legacy: (c) => (c.eldest ? 6 : 0) },
  Portion: { text: '+5 when this heir receives exactly two traits.', legacy: (c) => (c.share === 2 ? 5 : 0) },
} satisfies Record<string, Clause>

export const book = {
  ...archive,
  Balance: { text: '+1 in an equal division.', legacy: (c) => (c.even ? 1 : 0) },
  Legacy: {
    text: 'Pass three or more traits intact despite one match. The heir’s old copy is lost.',
    replacement: 'give',
  },
  Keepsake: {
    text: 'Receive three or more traits intact despite one match. Your old copy is lost.',
    replacement: 'take',
  },
  Vigil: { text: '+1 when the heir has one use left.', legacy: (c) => (c.uses === 1 ? 1 : 0) },
  Dowry: {
    text: 'Spend a use to take one compatible trait from another figure. Leave them one.',
    action: 'claim',
  },
  Covenant: { text: 'Spend a use to trade a trait for one from the unclaimed pile.', action: 'exchange' },
  Birthright: { text: 'An heir receiving this slip can pass again on the same turn.', relay: true },
  Seniority: {
    text: 'Spend a use to move any figure behind the eldest to the front. They age next.',
    action: 'promote',
  },
  Portion: { text: 'Divide two or more traits between two heirs with nothing lost.', preserve: true },
} satisfies Record<string, Clause>
export type Power = keyof typeof book
export const powers = Object.keys(book) as Power[]
export const effects = Object.fromEntries(powers.map((p) => [p, book[p].text])) as Record<Power, string>
const earlier: Partial<Record<Power, Clause>> = archive
export function inscription(card: Card, p: Power) {
  return card.legacy ? (earlier[p] ?? book[p]).text : effects[p]
}
export function clauses(card: Card): Clause[] {
  return [card.power, ...(card.extra ?? [])].flatMap((p) =>
    p ? [card.legacy ? (earlier[p] ?? book[p]) : book[p]] : []
  )
}
// Classic practice uses the original six effects and reward choices.
export const presets: Record<string, Power[]> = {
  'One heir': ['Foster', 'Endow', 'Legacy'],
  'Many heirs': ['Gift', 'Reclaim', 'Balance'],
}
export type Inscription = [card: number, power: Power]
// A classic run starts blank. Its first reward goes onto a single card in deal 02.
// In deal 03 the player can retain it, move it, or trade it for a different pair.
export const rewards: Inscription[] = [
  [1, 'Legacy'],
  [0, 'Gift'],
  [2, 'Endow'],
]
export const transfers = [0, 4, 4]
export const trade: Inscription[] = [
  [0, 'Foster'],
  [1, 'Balance'],
]
export type Face = [Color, Emblem, number, Power, 0 | 1]
export type Card = {
  legacy?: boolean
  id: number
  color: Color
  emblem: Emblem
  value: number
  power: Power | null
  extra?: Power[]
  carrier: 0 | 1
}
export type Table = { edition?: 1 | 2 | 3; live?: boolean; revised?: boolean; deck: Card[]; target: number }
export const names = [
  'Alder',
  'Briar',
  'Coral',
  'Dawn',
  'Elm',
  'Fern',
  'Garnet',
  'Hazel',
  'Iris',
  'Jade',
  'Kestrel',
  'Lark',
]
export function trait(table: Table, id: number) {
  const card = table.deck[Math.floor(id / 2)]!
  return id % 2 ? card.emblem : card.color
}
export function ability(table: Table, id: number) {
  const card = table.deck[Math.floor(id / 2)]!
  return id % 2 === card.carrier ? card.power : null
}
export function take<T>(items: T[], item: T) {
  const index = items.indexOf(item)
  if (index < 0) throw new Error('Item is missing from its source')
  return items.splice(index, 1)[0]!
}
