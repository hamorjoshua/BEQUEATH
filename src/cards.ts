export type Color = 'Red' | 'Blue' | 'Green' | 'Violet' | 'Gold'
export type Emblem = 'Moon' | 'Leaf' | 'Crown' | 'Star' | 'Key'
export type Trait = Color | Emblem
export const effects = {
  Gift: 'Spend a use to pass one trait to another figure for no renown. Keep at least one.',
  Reclaim: 'Spend a use to recover an unclaimed trait you lack.',
  Foster: 'Spend a use to seat the front figure in a vacancy immediately.',
  Endow: 'Spend a use to add one use to another figure.',
  Balance: 'Gain 2 extra when this trait passes in an equal division.',
  Legacy: 'Gain 1 extra when this trait passes in a whole estate of four or more.',
} as const
export type Power = keyof typeof effects
export const powers = Object.keys(effects) as Power[]
export const presets: Record<string, Power[]> = {
  'One heir': ['Foster', 'Endow', 'Legacy'],
  'Many heirs': ['Gift', 'Reclaim', 'Balance'],
}
export type Inscription = [card: number, power: Power]
// A run starts blank. Its first reward goes onto a single card in deal 02.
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
  id: number
  color: Color
  emblem: Emblem
  value: number
  power: Power | null
  carrier: 0 | 1
}
export type Table = { deck: Card[]; target: number }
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
