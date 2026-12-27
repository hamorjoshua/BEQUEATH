import { dying, figure, gain, type Figure, type State, type Move } from './game.ts'
import { names, ability, trait, type Table } from './cards.ts'
import { label, two, stamp, flex, section, intro, hint, tag, tiny, type Menu } from './pieces.ts'
export const title = 'Bequeath'
export const units = 'Renown'
export const help = [
  'Earn the target by passing traits. You lose at ten unclaimed traits, even if you also reach the target. You also lose below target if fewer than two figures remain in the house and cradle together.',
  'You may have one living figure pass its estate early each turn. A figure at zero uses must pass immediately. Resolve ties oldest first. Only seated figures with uses left can inherit.',
  'Pass the entire estate to one heir sharing no traits, or divide three or more traits. Abandon one and give the rest to two heirs, at least one each. Never duplicate a trait. Earn 1 per trait passed. Without a legal transfer the estate goes unclaimed.',
  'Each figure may spend one use each turn on an ability or to look ahead as far into the cradle as its trait count. Move one figure to the front. You need at least two traits and two waiting figures.',
  'Once each turn, two figures who have yet to act may marry. Exchange one trait each, avoiding duplicates. Both spend a use. Once per turn you can also spend one renown to renounce a trait. Keep at least one.',
  'An ability travels with its trait. Inheriting an ability never refreshes a figure. Acting does not prevent a bequest.',
  'End turn ages the eldest by one use, even after acting. Resolve any death. Seat the next arrival if a vacancy remains, then refresh the household. Try giving Alder’s estate to Coral in Deal 01.',
]
export const turn = (s: State) => 'Turn ' + two(s.turn) + ' · ' + s.unclaimed.length + ' / 10 lost'
export const opening = (t: Table) =>
  t.deck
    .slice(0, 4)
    .map((c) => names[c.id] + ' · ' + label(c))
    .join(' / ')
export function ending(_t: Table, s: State) {
  return s.finished.length + ' estates settled. ' + s.unclaimed.length + ' traits went unclaimed.'
}
const person = (id: number) => names[id]!
function token(t: Table, id: number) {
  const power = ability(t, id)
  return '<span class="token">' + stamp(trait(t, id)) + (power ? '<b>' + power + '</b>' : '') + '</span>'
}
function traits(t: Table, f: Figure) {
  return '<span class="tokens">' + f.traits.map((id) => token(t, id)).join('') + '</span>'
}
function portrait(t: Table, s: State, f: Figure) {
  const age =
    f.uses === 0
      ? 'Must pass'
      : (f.acted ? 'Acted' : '') +
        (f.acted && f === s.house[0] ? ' · ' : '') +
        (f === s.house[0] ? 'Eldest' : '')
  return (
    '<div class="person ' +
    (f === s.house[0] ? 'oldest' : '') +
    '">' +
    flex('<strong>' + person(f.id) + '</strong>', hint(age)) +
    traits(t, f) +
    flex(
      '<span class="pips">' +
        Array.from({ length: Math.min(f.uses, 6) }, () => '<i></i>').join('') +
        '</span>',
      hint(f.uses + ' use' + (f.uses === 1 ? '' : 's'))
    ) +
    '</div>'
  )
}
export function explain(t: Table, s: State, m: Move): string {
  const name = (id: number) => trait(t, id) + (ability(t, id) ? ' (' + ability(t, id) + ')' : '')
  switch (m[0]) {
    case 'whole':
      return person(m[1]) + ' passes everything to ' + person(m[2]) + ' (+' + gain(t, s, m) + ')'
    case 'split': {
      const [, id, left, right, lost, mask] = m
      const estate = figure(s, id).traits
      const part = (first: boolean) =>
        estate
          .filter((_, i) => i !== lost && !!(mask & (1 << i)) === first)
          .map(name)
          .join(', ')
      return (
        person(id) +
        ' loses ' +
        name(estate[lost]!) +
        '. ' +
        person(left) +
        ' takes ' +
        part(true) +
        '. ' +
        person(right) +
        ' takes ' +
        part(false) +
        ' (+' +
        gain(t, s, m) +
        ')'
      )
    }
    case 'end':
      return 'End turn' + (s.house.length ? ' · Age ' + person(s.house[0]!.id) : '')
    case 'look':
      return (
        person(m[1]) + ' looks ahead ' + Math.min(figure(s, m[1]).traits.length, s.cradle.length) + ' places'
      )
    case 'choose':
      return 'Bring ' + person(s.cradle[m[1]]!) + ' to the front'
    case 'unclaimed':
      return person(m[1]) + ' has no eligible heirs. Lose ' + figure(s, m[1]).traits.length + ' traits'
    case 'renounce':
      return person(m[1]) + ' gives up ' + name(m[2]) + ' and 1 renown'
    case 'marry':
      return person(m[1]) + ' gives ' + name(m[3]) + ' to ' + person(m[2]) + ' for ' + name(m[4])
    case 'gift':
      return person(m[1]) + ' gives ' + name(m[3]) + ' to ' + person(m[2])
    case 'recover':
      return person(m[1]) + ' reclaims ' + name(m[2])
    case 'foster':
      return person(m[1]) + ' raises ' + person(s.cradle[0]!)
    case 'endow':
      return person(m[1]) + ' gives ' + person(m[2]) + ' one use'
  }
}
function arrival(t: Table, id: number) {
  const c = t.deck[id]!
  return flex(
    '<b>' + person(id) + '</b>',
    '<div>' + tiny(c) + (c.power ? hint('on ' + (c.carrier ? c.emblem : c.color)) : '') + '</div>'
  )
}
export function board(t: Table, s: State) {
  return (
    section(
      'Cradle',
      s.cradle
        .slice(0, 2)
        .map((id) => arrival(t, id))
        .join('') || hint('Empty'),
      s.cradle.length + ' waiting'
    ) +
    (s.unclaimed.length
      ? section(
          'Unclaimed',
          '<div class="tokens">' + s.unclaimed.map((id) => token(t, id)).join('') + '</div>',
          s.unclaimed.length + ' of 10'
        )
      : '') +
    (s.finished.length ? section('Estates settled', hint(s.finished.map(person).join(' · '))) : '')
  )
}
export function context(t: Table, s: State) {
  return '<div class="house">' + s.house.map((f) => portrait(t, s, f)).join('') + '</div>'
}
const actions = {
  whole: 'Pass intact',
  split: 'Divide',
  unclaimed: 'Leave unclaimed',
  look: 'Look ahead',
  marry: 'Marry',
  renounce: 'Renounce',
  gift: 'Gift',
  recover: 'Reclaim',
  foster: 'Foster',
  endow: 'Endow',
} as const
function refine(t: Table, s: State, menu: Menu) {
  const list = menu.choices,
    first = list[0]!
  if (first[0] === 'choose' || first[0] === 'end') return ''
  const who = (id: number) => '<b>' + person(id) + '</b>' + traits(t, figure(s, id))
  const step = menu.branch(list, 'Choose a figure', (m) => m[1]!, who)
  const caption = intro(
    actions[first[0]],
    step ? 'Only eligible figures are shown.' : 'Choose the transfer or action to complete it.'
  )
  if (step) return caption + step
  if (list.length > 4) {
    const donor = figure(s, first[1])
    if (first[0] === 'split') {
      const lose = menu.branch(
        list,
        'Which trait goes unclaimed?',
        (m) => m[4]!,
        (i) => token(t, donor.traits[i]!)
      )
      if (lose) return caption + lose
    }
    if (['whole', 'split', 'marry', 'gift', 'endow'].includes(first[0])) {
      const pick = menu.branch(
        list,
        first[0] === 'split' ? 'First heir in house order' : 'Choose the other figure',
        (m) => m[2]!,
        who
      )
      if (pick) return caption + pick
    }
    if (first[0] === 'split') {
      const next = menu.branch(list, 'Second heir', (m) => m[3]!, who)
      if (next) return caption + next
      // Branch on one flexible trait at a time instead of listing hundreds of partitions.
      for (const [i, id] of donor.traits.entries()) {
        const give = menu.branch(
          list,
          'Who inherits ' + trait(t, id) + '?',
          (m) => (m[5]! & (1 << i) ? m[2]! : m[3]!),
          who
        )
        if (give) return caption + give
      }
    }
    if (first[0] === 'marry') {
      const swap = menu.branch(
        list,
        'Which trait does ' + person(first[1]) + ' give?',
        (m) => m[3]!,
        (id) => token(t, id)
      )
      if (swap) return caption + swap
    }
  }
  return caption + list.map((m) => menu.move(m, explain(t, s, m))).join('')
}
export function controls(t: Table, s: State, menu: Menu, narrowed: boolean) {
  if (s.preview)
    return (
      intro('Arrange the cradle', 'Choose one to come first. The others stay in order.') +
      menu.choices.map((m) => menu.move(m, arrival(t, s.cradle[m[1]!]!))).join('')
    )
  if (narrowed) return refine(t, s, menu)
  const forced = dying(s),
    eldest = s.house[0]
  const button = (op: keyof typeof actions) =>
    menu.group(menu.list(op), actions[op], op === 'whole' || op === 'split' ? 'primary' : 'soft')
  const estate = button('whole') + button('split') + button('unclaimed')
  const more =
    button('look') +
    button('marry') +
    button('gift') +
    button('recover') +
    button('foster') +
    button('endow') +
    button('renounce')
  const text = forced
    ? 'Resolve this estate before continuing.'
    : eldest?.uses === 1
      ? person(eldest.id) + ' must pass when this turn ends.'
      : 'Pass traits to an heir who lacks them. Earn 1 per trait passed.'
  const end = menu.list('end')[0]
  return (
    intro(forced ? person(forced.id) + ' must pass' : 'Tend the house', text) +
    (estate
      ? tag(forced ? 'Settle the estate' : 'One voluntary bequest') +
        '<div class="choices">' +
        estate +
        '</div>'
      : '') +
    (more ? '<div class="choices">' + more + '</div>' : '') +
    (end ? menu.move(end, explain(t, s, end), 'secondary') : '')
  )
}
