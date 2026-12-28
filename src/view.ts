import {
  blocked,
  wholeRight,
  canRelay,
  overlaps,
  continuity,
  displaced,
  dying,
  figure,
  gain,
  distribution,
  type Figure,
  type State,
  type Move,
} from './game.ts'
import { names, printed, trait, inscription, clauses, type Table } from './cards.ts'
import { choose, commit, label, two, stamp, zone, hint, tag, row, type Scene } from './pieces.ts'
export const title = 'Bequeath'
export const units = 'Renown'
const classic = [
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
export function explain(t: Table, s: State, m: Move): string {
  const name = (id: number) => {
    const abilities = printed(t, id)
    return trait(t, id) + (abilities.length ? ' (' + abilities.join(' + ') + ')' : '')
  }
  switch (m[0]) {
    case 'whole': {
      const loss = displaced(t, s, m)
      return (
        person(m[1]) +
        ' passes everything to ' +
        person(m[2]) +
        ' (+' +
        gain(t, s, m) +
        ')' +
        (loss === undefined ? '' : '. ' + person(m[2]) + ' surrenders ' + name(loss))
      )
    }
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
        (lost === -1 ? ' divides without loss' : ' loses ' + name(estate[lost]!)) +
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
    case 'claim':
      return person(m[1]) + ' takes ' + name(m[3]) + ' from ' + person(m[2])
    case 'exchange':
      return person(m[1]) + ' trades ' + name(m[2]) + ' for unclaimed ' + name(m[3])
    case 'promote':
      return person(m[1]) + ' moves ' + person(m[2]) + ' to the head of the house'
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
export function rewardLabel(t: Table, id: number) {
  const carrier = t.deck[id]!.carrier
  return names[id] + ' · ' + trait(t, 2 * id + (t.edition === 4 ? 1 - carrier : carrier))
}
export function rules(t: Table) {
  return [
    'Tap a household member to see eligible heirs. Tap a highlighted heir for a whole transfer. Divide shows the estate and both heirs together. Each trait remembers who carried it.',
    ...classic.slice(0, 2),
    ...(t.edition === 4
      ? [
          'An heir’s uses are also the number of traits they can receive in one share. Inheriting costs no uses. Spending a use shrinks that limit. Endow can raise it. Each figure starts with a succession right and a household action on separate slips.',
          'Pass intact if the estate fits. Legacy on the donor or Keepsake on the heir removes the limit and lets you replace one matching trait. Vigil on the donor does both for an heir with one use left. Birthright removes the size limit. Estates of one or two may always replace one match if they fit. The old copy goes unclaimed. Two matches always block a whole transfer.',
          'To divide, lose one of at least three traits and share the rest between two heirs without duplicates. Each share must fit. Balance waives both limits for equal shares. Portion waives both limits and lets you lose nothing, even with two traits. An estate without a legal transfer goes unclaimed.',
        ]
      : []),
    ...(t.revised
      ? [
          ...(t.edition === 4
            ? []
            : [
                t.edition === 3
                  ? 'You can replace one match in an estate of one or two traits. For three or more, the donor needs Legacy or the heir needs Keepsake. The heir’s old slip and its inscription go unclaimed. Two matches always block the transfer.'
                  : 'A single heir may have one trait in common. Their old copy, including any inscription, goes unclaimed. The incoming slip replaces it. Two matches block an intact inheritance.',
              ]),
          t.edition === 3 || t.edition === 4
            ? 'Each trait passed earns 1 renown. Passing on a complete inheritance of two or more traits in a whole estate adds 1. All bonuses together are limited to 1 per two traits passed, up to 2 per estate.'
            : 'Each trait passed earns 1 renown. Passing a whole estate earns 3 more if the donor still holds an entire estate of two or more slips inherited intact. This bonus applies once per transfer.',
          ...(t.edition === 4
            ? []
            : [
                'To divide three or more traits, lose one and share the rest between two heirs. Give each at least one. No duplicates. If no transfer is legal, the estate goes unclaimed.',
              ]),
        ]
      : [classic[2]!]),
    ...(t.edition === 3 || t.edition === 4
      ? [
          'Portion can divide even two traits without losing one. Birthright lets its new heir pass again this turn. A trait may belong to a different figure after a trade. Tap the new holder to use its ability.',
        ]
      : []),
    'Open Family tree to follow a person or a single trait through successive heirs. Select a name to see their other branches.',
    ...classic.slice(3, 6),
    'The eldest loses a use when the turn ends. Settle any death, fill one seat and refresh actions.' +
      (t.live ? '' : ' Try passing Alder to Coral in Study 01.'),
  ]
}
function cameo(id: number, track = false) {
  const hair = [
    'M15 21Q5 0 25 5Q35 1 37 17L32 14L28 19L23 16L17 28Z',
    'M10 23Q10 2 25 4Q39 4 36 17L23 13L22 23L17 32Q3 31 10 23',
    'M14 19Q6 16 10 10Q9 3 18 5Q24 0 30 5Q42 4 37 15L33 13Q21 18 21 25L16 27Z',
    'M12 14Q25 -1 38 14L36 17L31 13L27 12Q19 14 19 26L13 29Z',
  ]
  return (
    '<svg ' +
    (track ? 'data-piece="p' + id + '" ' : '') +
    'class="cameo shade' +
    (id % 4) +
    '" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="currentColor"/><g fill="var(--ivory)" transform="' +
    (id % 3 === 1 ? 'translate(48 0) scale(-1 1)' : '') +
    '"><path d="M6 42L17 35L18 29Q8 17 17 11Q32 3 34 19L38 25L34 26L33 32Q31 35 27 34L28 37L41 43Q25 51 6 42Z"/><path d="' +
    hair[id % 4] +
    '" fill="var(--ivory)"/><path d="M29 20L33 19L31 21ZM17 35L28 39L22 42Z" fill="currentColor"/></g></svg>'
  )
}
function token(t: Table, id: number, track = false) {
  const text = printed(t, id).join(' + ')
  return (
    '<span class="token" ' +
    (track ? 'data-piece="t' + id + '"' : '') +
    '>' +
    stamp(trait(t, id)) +
    (text ? '<b>' + text + '</b>' : '') +
    '</span>'
  )
}
function tokens(t: Table, ids: number[], track = false) {
  return '<span class="tokens">' + ids.map((id) => token(t, id, track)).join('') + '</span>'
}
function member(t: Table, f: Figure, eldest: boolean) {
  return (
    '<span class="portrait" data-seat="' +
    f.id +
    '">' +
    row(cameo(f.id, true), '<strong>' + person(f.id) + '</strong>') +
    hint(
      !f.uses
        ? 'Must pass now'
        : (eldest ? 'Eldest · ' : '') +
            f.uses +
            (t.edition === 4 ? (f.uses === 1 ? ' use' : ' uses') : ' left') +
            (f.acted ? ' · Acted' : '')
    ) +
    tokens(t, f.traits, true) +
    '</span>'
  )
}
// Follow one physical token, never just a color or an emblem. Two identical
// emblems can take different routes through a divided household.
function tree(t: Table, s: State, focus: number, selected?: number) {
  const home = [...s.finished, ...s.house.map((f) => f.id)]
  const link = (id: number | null, cls = 'relative', slip?: number) =>
    id === null
      ? '<span class="unowned">Unclaimed</span>'
      : choose(
          'tree:' + id + (slip === undefined ? '' : ':' + slip),
          cameo(id) + '<b>' + person(id) + '</b>',
          cls
        )
  const incoming = s.lineage.filter((edge) => edge.to === focus)
  const outgoing = s.lineage.filter((edge) => edge.from === focus)
  const slips = [
    ...new Set(
      [...incoming, ...outgoing]
        .flatMap((edge) => edge.traits)
        .concat(
          s.house.find((f) => f.id === focus)?.traits ?? [],
          [2 * focus, 2 * focus + 1],
          s.passage.filter((p) => p.to === focus).map((p) => p.token)
        )
    ),
  ]
  const path = (id: number) => s.passage.filter((p) => p.token === id)
  const active =
    selected !== undefined && slips.includes(selected)
      ? selected
      : slips.sort((a, b) => path(b).length - path(a).length)[0]!
  const route = path(active)
  const node = (id: number | null) => link(id, 'relative' + (id === focus ? ' current' : ''), active)
  const thread =
    '<div class="path">' +
    node(Math.floor(active / 2)) +
    route
      .map((step) => '<div class="descent">' + hint(step.via + ' · T' + step.turn) + '</div>' + node(step.to))
      .join('') +
    '</div>'
  const pick = (id: number) =>
    choose(
      'tree:' + focus + ':' + id,
      token(t, id) + hint('From ' + person(Math.floor(id / 2))),
      active === id ? 'slip following' : 'slip'
    )
  const branch = (edges: State['lineage'], inbound: boolean) =>
    edges
      .map(
        (edge) =>
          '<div class="edge">' +
          link(inbound ? edge.from : edge.to) +
          hint('Turn ' + edge.turn) +
          tokens(t, edge.traits) +
          '</div>'
      )
      .join('')
  return {
    title: person(focus) + '’s family',
    content:
      '<div class="genealogy">' +
      row(tag('Line of descent'), token(t, active)) +
      thread +
      hint('Trace a trait from its original owner. Tap a portrait to follow another branch.') +
      '<div class="slips">' +
      slips.map(pick).join('') +
      '</div>' +
      (incoming.length
        ? tag('Inherited from') + '<div class="kinsfolk">' + branch(incoming, true) + '</div>'
        : '') +
      (outgoing.length
        ? tag('Passed to') + '<div class="kinsfolk">' + branch(outgoing, false) + '</div>'
        : '') +
      tag('Family tree · ' + s.finished.length + ' estates') +
      '<div class="roster">' +
      home.map((id) => node(id)).join('') +
      '</div></div>',
  }
}
type Split = Extract<Move, ['split', ...number[]]>
const splitKey = (m: Split) => 'divide:' + m.slice(1).join(':')
function panel(t: Table, s: State, moves: Move[], selection: string) {
  const [, donor, left, right, lost, mask] = selection.split(':').map(Number)
  const choices = moves.filter(
    (m): m is Split => m[0] === 'split' && m[1] === donor && m[2] === left && m[3] === right
  )
  const index = choices.findIndex((m) => m[4] === lost && m[5] === mask)
  const choice = choices[index]!
  const estate = figure(s, choice[1])
  const parts = distribution(s, choice)
  const even = parts[0]!.traits.length === parts[1]!.traits.length
  const exception = estate.traits.find((id) =>
    clauses(t, id).some((c) => c.splitLimit === 'ignore' || (even && c.splitLimit === 'equal'))
  )
  const plans = parts
    .slice(0, 2)
    .map((part) => {
      const heir = figure(s, part.to!)
      return (
        '<div class="projected">' +
        row(cameo(heir.id), '<b>' + person(heir.id) + '</b>') +
        hint(heir.uses + (heir.uses === 1 ? ' use · Now' : ' uses · Now')) +
        tokens(t, heir.traits) +
        hint(
          t.edition === 4
            ? part.traits.length > heir.uses && exception !== undefined
              ? 'Gains ' + part.traits.length + ' via ' + printed(t, exception)[0]
              : 'Gains ' + part.traits.length + ' of ' + heir.uses + ' allowed'
            : 'Gains ' + part.traits.length
        ) +
        tokens(t, part.traits) +
        '</div>'
      )
    })
    .join('')
  const owner = (m: Split, i: number) => (i === m[4] ? 0 : m[5] & (1 << i) ? 1 : 2)
  const edit = estate.traits
    .map((tokenId, i) => {
      const opts = [1, 0, 2]
        .map((to) => {
          const current = owner(choice, i) === to
          // Keep other placements fixed when possible. If changing the lost slip or
          // moving an heir's last trait, show the closest complete legal allocation.
          let best: Split | undefined,
            edits = Infinity
          for (const other of choices) {
            if (owner(other, i) !== to) continue
            const cost = estate.traits.reduce(
              (v, _, k) => v + Number(owner(other, k) !== owner(choice, k)),
              0
            )
            if (cost < edits) {
              best = other
              edits = cost
            }
          }
          const name = to === 0 ? 'Lose' : person(choice[to === 1 ? 2 : 3])
          return best
            ? choose(splitKey(best), name, current ? 'selected' : 'soft')
            : '<button disabled>' + name + '</button>'
        })
        .join('')
      return '<div class="assignment">' + token(t, tokenId) + '<div class="routes">' + opts + '</div></div>'
    })
    .join('')
  const amount = gain(t, s, choice)
  const commitLabel = 'Pass to ' + person(choice[2]) + ' &amp; ' + person(choice[3]) + ' · +' + amount
  return {
    title: person(choice[1]) + '’s estate',
    content:
      '<div class="split-head"><div class="plans">' +
      plans +
      '</div>' +
      (choice[4] === -1
        ? row(tag('Portion'), '<b>Nothing lost</b>', hint(s.unclaimed.length + ' / 10'))
        : row(
            tag('Unclaimed'),
            token(t, estate.traits[choice[4]]!),
            hint(s.unclaimed.length + 1 + ' / 10')
          )) +
      '</div>' +
      (choice[4] !== -1 && s.unclaimed.length === 9 ? '<p class="loss">This would lose the house.</p>' : '') +
      (t.edition === 3 || t.edition === 4
        ? hint(
            estate.traits.length -
              Number(choice[4] >= 0) +
              ' traits · +' +
              (amount - estate.traits.length + Number(choice[4] >= 0)) +
              ' bonus'
          )
        : '') +
      hint(
        'Choose a destination per trait. If necessary another trait swaps so each heir receives a share.'
      ) +
      (choice[4] !== -1 && choices.some((m) => m[4] === -1)
        ? choose(splitKey(choices.find((m) => m[4] === -1)!), 'Use Portion · lose nothing')
        : '') +
      edit +
      row(
        choose(splitKey(choices[(index + choices.length - 1) % choices.length]!), '‹ Prev'),
        hint(index + 1 + ' of ' + choices.length),
        choose(splitKey(choices[(index + 1) % choices.length]!), 'Next ›')
      ) +
      '<div class="confirm">' +
      commit(moves, choice, commitLabel) +
      '</div>',
  }
}
export function scene(t: Table, s: State, moves: Move[], selection: string): Scene {
  const forced = dying(s)
  const [action, x, y] = selection.split(':')
  const id = action === 'waiting' ? Number(x) : (forced?.id ?? (x === undefined ? undefined : Number(x)))
  const donor = s.house.find((f) => f.id === id)
  const relevant = moves.filter((m) => m[1] === id || (m[0] === 'marry' && m[2] === id))
  function arrival(id: number) {
    const c = t.deck[id]!
    return member(t, { id, uses: c.value, traits: [2 * id, 2 * id + 1], acted: false }, false)
  }
  const living = s.house
    .map((f) => {
      const html = member(t, f, f === s.house[0])
      const gift = relevant.find((m) => m[0] === 'whole' && m[2] === f.id)
      const cls = 'person ' + (f === donor ? 'chosen ' : '') + (!f.uses ? 'dying ' : '')
      if (gift) {
        const loss = displaced(t, s, gift)
        const right =
          t.edition === 4 &&
          donor &&
          (donor.traits.length > f.uses || (loss !== undefined && donor.traits.length > 2))
            ? wholeRight(t, donor, f, loss !== undefined && donor.traits.length > 2)
            : undefined
        const via = right === undefined ? '' : hint('Via ' + printed(t, right)[0] + ' · ' + trait(t, right))
        const price =
          loss === undefined
            ? ''
            : '<span class="sacrifice">Give up ' +
              trait(t, loss) +
              ' ' +
              printed(t, loss).join(' + ') +
              ' · ' +
              (s.unclaimed.length === 9
                ? '10 / 10 · Lose the house'
                : s.unclaimed.length + 1 + ' / 10 lost') +
              '</span>'
        return commit(
          moves,
          gift,
          html +
            '<em>Inherit all · +' +
            gain(t, s, gift) +
            (t.edition === 3 || t.edition === 4
              ? hint(
                  donor!.traits.length + ' traits · +' + (gain(t, s, gift) - donor!.traits.length) + ' bonus'
                )
              : continuity(t, s, gift)
                ? hint('Includes +3 intact')
                : '') +
            via +
            '</em>' +
            price,
          cls + ' eligible'
        )
      }
      const locked =
        moves.length > 0 &&
        t.edition === 3 &&
        donor &&
        donor !== f &&
        !s.preview &&
        donor.traits.length > 2 &&
        (forced || !s.bequeathed || canRelay(t, s, donor)) &&
        f.uses > 0 &&
        overlaps(t, donor, f).length === 1
      let reason = locked ? hint('Needs Legacy or Keepsake') : ''
      if (
        t.edition === 4 &&
        moves.length &&
        donor &&
        donor !== f &&
        f.uses > 0 &&
        !s.preview &&
        (forced || !s.bequeathed || canRelay(t, s, donor))
      ) {
        const why = blocked(t, donor, f)
        if (why === 'limit') reason = hint('Can take ' + f.uses + ' of ' + donor.traits.length)
        if (why === 'match') reason = hint('Match · needs Legacy, Keepsake or Vigil at 1 use')
        if (why === 'duplicates') reason = hint('Two or more matches')
      }
      if ((forced && forced !== f) || s.preview) return '<div class="' + cls + '">' + html + reason + '</div>'
      return choose(f === donor ? '' : 'person:' + f.id, html + reason, cls)
    })
    .join('')
  const upcoming = s.preview
    ? s.cradle
        .slice(0, s.preview)
        .map((fid, i) => commit(moves, moves[i]!, arrival(fid) + '<em>Bring forward</em>', 'person eligible'))
        .join('')
    : s.cradle
        .slice(0, 2)
        .map((id) => choose('waiting:' + id, arrival(id), 'person'))
        .join('')
  const house =
    '<div class="tree-top">' +
    row(
      tag('Household · ' + s.house.length + ' of 5'),
      choose(
        'tree:' + (s.finished.at(-1) ?? s.house[0]!.id),
        'Family tree · ' + s.finished.length,
        'tree-link'
      )
    ) +
    '<h2>' +
    (s.preview
      ? 'Choose the next arrival'
      : forced
        ? person(forced.id) + ' must pass'
        : 'Line of succession') +
    '</h2></div>' +
    '<div class="canopy">' +
    living +
    '</div>'
  const cradle = zone(
    s.preview ? 'Choose from the cradle' : 'Cradle',
    '<div class="canopy">' + upcoming + '</div>',
    hint(s.cradle.length + ' waiting')
  )
  const lineage = s.finished.length
    ? zone(
        'Family tree',
        '<div class="roster">' +
          s.finished
            .map((id) => choose('tree:' + id, cameo(id, true) + '<b>' + person(id) + '</b>', 'relative'))
            .join('') +
          '</div>',
        hint('Tap to trace')
      )
    : ''
  const lost = s.unclaimed.length
    ? zone('Unclaimed', tokens(t, s.unclaimed, true), hint(s.unclaimed.length + ' of 10'))
    : ''
  const body =
    '<div class="household"><div>' +
    (s.preview ? cradle + house : house + cradle) +
    '</div><div>' +
    lineage +
    lost +
    '</div></div>'
  if (action === 'tree')
    return { body, sheet: tree(t, s, Number(x), y === undefined ? undefined : Number(y)) }
  if (!moves.length || s.preview) return { body }
  if (action === 'divide') return { body, sheet: panel(t, s, moves, selection) }
  // Each inscription stays beside the physical trait that carries it.
  const readings = (ids: number[]) => {
    const rows = ids.flatMap((i) =>
      printed(t, i).map(
        (p) =>
          '<li>' +
          stamp(trait(t, i)) +
          '<div><b>' +
          p +
          '</b> ' +
          inscription(t.deck[Math.floor(i / 2)]!, p) +
          '</div></li>'
      )
    )
    if (!rows.length) return ''
    return '<ul class="abilities" aria-label="Abilities by trait">' + rows.join('') + '</ul>'
  }
  if (action === 'waiting') {
    const card = t.deck[id!]!
    return {
      body,
      dock:
        row('<b>' + person(id!) + '</b>', choose('', 'Close', 'link-btn')) +
        (readings(t.edition === 4 ? [id! * 2, id! * 2 + 1] : [id! * 2 + card.carrier]) ||
          hint('No inscription.')),
    }
  }
  const end = moves.find((m) => m[0] === 'end')
  const endButton = end ? commit(moves, end, explain(t, s, end), 'secondary') : ''
  if (!donor)
    return {
      body,
      dock: row(
        hint(
          t.edition === 4
            ? 'Tap a figure. Uses also limit how many traits an heir can take.'
            : 'Tap a figure to pass an estate or spend a use.'
        ),
        endButton
      ),
    }
  const caption = row(
    choose('tree:' + donor.id, person(donor.id) + ' · Family tree', 'tree-link'),
    forced ? hint('Estate due') : choose('', 'Close', 'link-btn')
  )
  const text = readings(donor.traits)
  const byPair = new Map<string, Split>()
  for (const m of relevant)
    if (m[0] === 'split') {
      const k = m[2] + '-' + m[3]
      if (!byPair.has(k)) byPair.set(k, m)
    }
  const pairs = Array.from(byPair.values(), (m) =>
    choose(splitKey(m), 'Divide ' + person(m[1]) + ' → ' + person(m[2]) + ' &amp; ' + person(m[3]), 'primary')
  )
  const extra = relevant.filter((m) => !['whole', 'split', 'end', 'choose'].includes(m[0]))
  if (action === 'act') {
    const list = extra.filter((m) => m[0] === y)
    return {
      body,
      sheet: {
        title: person(donor.id) + ' · ' + y,
        content: text + list.map((m) => commit(moves, m, explain(t, s, m), 'choice')).join(''),
      },
    }
  }
  const more = [...new Set(extra.map((m) => m[0]))].map((op) => {
    const list = extra.filter((m) => m[0] === op)
    if (list.length === 1)
      return commit(moves, list[0]!, explain(t, s, list[0]!), op === 'unclaimed' ? 'warn' : 'soft')
    return choose(
      'act:' + donor.id + ':' + op,
      (op === 'claim'
        ? 'Dowry'
        : op === 'exchange'
          ? 'Covenant'
          : op === 'promote'
            ? 'Seniority'
            : op === 'recover'
              ? 'Reclaim'
              : op[0]!.toUpperCase() + op.slice(1)) +
        ' · ' +
        list.length
    )
  })
  const take = relevant.some((m) => m[0] === 'whole')
    ? hint('Tap a highlighted heir to receive all of ' + person(donor.id) + '’s traits.')
    : ''
  return {
    body,
    dock:
      caption +
      (t.edition === 4
        ? hint(donor.traits.length + ' traits · Each heir normally takes up to their remaining uses.')
        : '') +
      (canRelay(t, s, donor) && !forced ? hint('Birthright · this heir can pass again now.') : take) +
      '<div class="options">' +
      pairs.concat(more).join('') +
      '</div>' +
      (donor === forced ? '' : endButton) +
      text,
  }
}
