import { scene } from './view.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { distribution, dying, figure, initial, legal, outcome, play } from './game.ts'
import { ability } from './cards.ts'
import { canUndo, tableFor, blank, guideFor, replay } from './session.ts'

test('the first split leaves a forced whole bequest when Briar ages', () => {
  const t = tableFor(blank())
  const moves = guideFor(blank())
  const states = replay(t, moves.slice(0, 7))
  assert.equal(states[4]!.renown, 6)
  assert.ok(!legal(t, states[4]!).some((m) => m[0] === 'whole' && m[1] === 4))
  assert.equal(states[5]!.renown, 11)
  assert.equal(dying(states[6]!)!.id, 1)
  assert.ok(legal(t, states[6]!).every((m) => m[1] === 1))
  assert.equal(states[7]!.renown, 17)
  assert.equal(states[7]!.turn, 4)
})
test('Gift follows Alder’s Red to Elm and then to Briar, with independent use counters', () => {
  const t = tableFor({ kind: 'single', index: 0, enabled: ['Gift', 'Reclaim', 'Balance'] })
  const s = replay(t, [...guideFor(blank()).slice(0, 4), ['gift', 4, 1, 0], ['whole', 4, 3]]).at(-1)!
  assert.equal(s.renown, 11)
  assert.equal(s.unclaimed.length, 0)
  const briar = figure(s, 1)
  assert.ok(briar.traits.includes(0))
  assert.equal(ability(t, 0), 'Gift')
  assert.equal(briar.uses, 1)
  assert.equal(briar.acted, false)
  assert.ok(legal(t, s).some((m) => m[0] === 'gift' && m[1] === 1))
})
test('simultaneous deaths resolve oldest first and neither spouse may inherit', () => {
  const t = tableFor(blank())
  const s = initial(t)
  s.house[0]!.uses = s.house[1]!.uses = 1
  const next = play(t, s, ['marry', 0, 1, 0, 2])
  assert.equal(dying(next)!.id, 0)
  for (const m of legal(t, next)) {
    assert.equal(m[1], 0)
    if (m[0] === 'whole') assert.notEqual(m[2], 1)
  }
  const last = play(t, next, legal(t, next)[0]!)
  assert.equal(dying(last)!.id, 1)
  assert.equal(last.bequeathed, false)
})
test('a final use spent looking ahead completes the cradle choice before succession', () => {
  const t = tableFor(blank()),
    s = initial(t)
  s.house[0]!.uses = 1
  const next = play(t, s, ['look', 0])
  assert.deepEqual(legal(t, next), [
    ['choose', 0],
    ['choose', 1],
  ])
  const after = play(t, next, ['choose', 1])
  assert.equal(after.cradle[0], 5)
  assert.equal(dying(after)!.id, 0)
})
test('the tenth unclaimed trait defeats a simultaneous win', () => {
  const t = tableFor(blank()),
    s = initial(t)
  s.unclaimed = Array.from({ length: 10 }, (_, i) => i)
  s.renown = t.target
  assert.equal(outcome(t, s), 'lost')
})

test('both previews match the exact inherited traits and unclaimed token in the family record', () => {
  const t = { ...tableFor(blank()), live: true }
  const path = guideFor(blank())
  const states = replay(t, path.slice(0, 7))
  const before = states[4]!,
    after = states[5]!
  const parts = distribution(before, path[4]!)
  assert.deepEqual(
    parts.map((p) => p.to),
    [1, 3, null]
  )
  assert.deepEqual(after.lineage.slice(-3), parts)
  assert.ok(parts.every((p) => p.from === 4 && p.turn === before.turn))
  for (const p of parts) {
    const target = p.to === null ? after.unclaimed : figure(after, p.to).traits
    assert.ok(p.traits.length > 0 && p.traits.every((id) => target.includes(id)))
  }
  assert.deepEqual(parts.flatMap((p) => p.traits).sort(), [...figure(before, 4).traits].sort())
  assert.deepEqual(states[7]!.lineage.slice(0, -1), after.lineage)
  assert.ok(canUndo(t, states.slice(0, 2)))
  assert.ok(!canUndo(t, states.slice(0, 3)))
})
test('multiple clauses on the same token follow it to the next generation', () => {
  const t = { ...tableFor(blank()), live: true }
  t.deck[0]!.power = 'Gift'
  t.deck[0]!.extra = ['Keepsake']
  const start = replay(t, guideFor(blank()).slice(0, 3)).at(-1)!
  assert.equal(start.renown, 8)
  assert.ok(legal(t, start).some((m) => m[0] === 'gift' && m[1] === 4))
})

test('one conflict surrenders the old slip and its ability, two conflicts forbid the intact transfer', () => {
  const t = { ...tableFor(blank()), live: true, revised: true }
  t.deck[0]!.power = 'Gift'
  t.deck[3]!.power = 'Foster'
  const s = initial(t)
  const next = play(t, s, ['whole', 0, 3])
  assert.deepEqual(next.unclaimed, [6])
  assert.deepEqual(figure(next, 3).traits, [7, 0, 1])
  assert.deepEqual(
    next.passage.filter((p) => p.token === 6).map((p) => p.to),
    [null]
  )
  assert.match(scene(t, s, legal(t, s), 'person:0').body, /Give up Red Foster/)
  assert.ok(legal(t, next).some((m) => m[0] === 'gift' && m[1] === 3))
  assert.ok(!legal(t, next).some((m) => m[0] === 'foster' && m[1] === 3))
  t.deck[3]!.emblem = 'Moon'
  assert.ok(!legal(t, s).some((m) => m[0] === 'whole' && m[1] === 0 && m[2] === 3))
})
test('keeping an inherited estate intact earns the continuation once and traces the same slip', () => {
  const t = { ...tableFor(blank()), live: true, revised: true }
  const s = replay(t, [['whole', 0, 1], ['end'], ['whole', 1, 2]]).at(-1)!
  assert.equal(s.renown, 2 + 4 + 3)
  assert.deepEqual(
    s.passage.filter((p) => p.token === 0).map((p) => p.to),
    [1, 2]
  )
  const branch = scene(t, s, legal(t, s), 'tree:1:0').sheet!.content
  assert.match(branch, /Alder[\s\S]*Briar[\s\S]*Coral/)
  assert.doesNotMatch(branch, /Kestrel/)
})
test('the tenth displaced trait loses even when the score reaches the target', () => {
  const t = { ...tableFor(blank()), live: true, revised: true, target: 2 }
  const s = initial(t)
  s.unclaimed = Array.from({ length: 9 }, (_, i) => i + 8)
  assert.match(scene(t, s, legal(t, s), 'person:0').body, /Lose the house/)
  assert.equal(outcome(t, play(t, s, ['whole', 0, 3])), 'lost')
})

function liveTable() {
  const t = { ...tableFor(blank()), live: true, revised: true, edition: 3 as const, target: 999 }
  for (const c of t.deck) c.legacy = false
  return t
}

test('the right to replace a duplicate travels with the slip and works from the correct side', () => {
  const t = liveTable()
  const s = replay(t, [['whole', 0, 1], ['end']]).at(-1)!
  const canPass = () => legal(t, s).some((m) => m.join() === 'whole,1,3')
  assert.equal(canPass(), false)
  assert.match(scene(t, s, legal(t, s), 'person:1').body, /Needs Legacy or Keepsake/)
  t.deck[0]!.power = 'Keepsake'
  assert.equal(canPass(), false)
  t.deck[0]!.power = 'Legacy'
  assert.equal(canPass(), true)
  t.deck[0]!.power = null
  t.deck[3]!.power = 'Keepsake'
  assert.equal(canPass(), true)
  const next = play(t, s, ['whole', 1, 3])
  assert.deepEqual(next.unclaimed, [6])
  assert.ok(figure(next, 3).traits.includes(0))
  assert.equal(next.renown, 7)
})
test('Portion divides two slips with no loss, Birthright lets the recipient pass again', () => {
  const t = liveTable()
  const s = initial(t)
  assert.ok(!legal(t, s).some((m) => m[0] === 'split'))
  t.deck[0]!.power = 'Portion'
  const m = legal(t, s).find((m) => m.join() === 'split,0,1,2,-1,1')!
  assert.ok(m)
  assert.deepEqual(
    distribution(s, m).map((r) => r.traits),
    [[0], [1]]
  )
  const split = play(t, s, m)
  assert.equal(split.renown, 2)
  assert.deepEqual(split.unclaimed, [])
  assert.ok(!legal(t, split).some((m) => m[0] === 'whole'))
  t.deck[0]!.power = 'Birthright'
  const recipient = play(t, s, ['whole', 0, 1])
  assert.ok(legal(t, recipient).some((m) => m.join() === 'whole,1,2'))
  assert.ok(!legal(t, recipient).some((m) => m[0] === 'whole' && m[1] !== 1))
  assert.deepEqual(
    play(t, recipient, ['whole', 1, 2]).lineage.map((r) => r.to),
    [1, 2]
  )
})
test('slips move between figures and unclaimed, with a separate reading for each power', () => {
  const t = liveTable()
  t.deck[0]!.power = 'Dowry'
  t.deck[1]!.power = 'Covenant'
  t.deck[2]!.power = 'Seniority'
  const start = initial(t)
  start.renown = 2
  const moved = play(t, start, ['promote', 2, 3])
  assert.equal(moved.house[0]!.id, 3)
  assert.equal(figure(moved, 2).uses, 2)
  const taken = play(t, moved, ['claim', 0, 1, 2])
  assert.deepEqual(figure(taken, 1).traits, [3])
  assert.equal(taken.passage.at(-1)?.via, 'Dowry')
  const dock = scene(t, taken, legal(t, taken), 'person:0').dock!
  assert.match(dock, /<ul class="abilities".*<li>.*Dowry.*<\/li><li>.*Covenant.*<\/li>/)
  const s = play(t, play(t, taken, ['renounce', 2, 4]), ['end'])
  assert.ok(legal(t, s).some((m) => m.join() === 'exchange,0,1,4'))
  const after = play(t, s, ['exchange', 0, 1, 4])
  assert.deepEqual(after.unclaimed, [1])
  assert.ok(figure(after, 0).traits.includes(4))
  assert.deepEqual(
    after.passage.slice(-2).map((x) => [x.token, x.to]),
    [
      [1, null],
      [4, 0],
    ]
  )
})
test('all bonuses together are capped, even with several reward inscriptions', () => {
  const t = liveTable()
  t.deck[0]!.power = 'Vigil'
  t.deck[0]!.extra = ['Vigil']
  const s = initial(t)
  figure(s, 1).uses = 1
  assert.equal(play(t, s, ['whole', 0, 1]).renown, 3)
})

test('the inheritance limit follows current uses, but receiving spends none of them', () => {
  const t = { ...liveTable(), edition: 4 as const }
  const s = initial(t)
  figure(s, 1).uses = 1
  const canPass = (state: typeof s) => legal(t, state).some((m) => m.join() === 'whole,0,1')
  assert.equal(canPass(s), false)
  assert.match(scene(t, s, legal(t, s), 'person:0').body, /Can take 1 of 2/)
  assert.ok(legal({ ...t, edition: 3 }, s).some((m) => m.join() === 'whole,0,1'))
  t.deck[2]!.extra = ['Endow']
  assert.ok(legal(t, s).some((m) => m.join() === 'endow,2,1'))
  const raised = play(t, s, ['endow', 2, 1])
  assert.ok(canPass(raised))
  const passed = play(t, raised, ['whole', 0, 1])
  assert.equal(figure(passed, 1).uses, 2)
  assert.equal(figure(s, 1).uses, 1)
  t.deck[0]!.power = 'Keepsake'
  assert.equal(canPass(s), false)
  t.deck[1]!.power = 'Keepsake'
  assert.ok(canPass(s))
  t.deck[1]!.power = null
  t.deck[0]!.power = 'Vigil'
  assert.ok(canPass(s))
  assert.equal(play(t, s, ['whole', 0, 1]).renown, 3)
})

test('a split can send the inheritance right and the household action to different heirs', () => {
  const t = { ...liveTable(), edition: 4 as const }
  t.deck[0]!.power = 'Portion'
  t.deck[0]!.extra = ['Endow']
  const s = initial(t)
  const split = legal(t, s).find((m) => m.join() === 'split,0,1,2,-1,1')!
  assert.ok(split)
  const next = play(t, s, split)
  assert.ok(legal(t, next).some((m) => m.join() === 'endow,2,3'))
  assert.ok(!legal(t, next).some((m) => m[0] === 'endow' && m[1] === 1))
  const later = legal(t, play(t, next, ['end']))
  assert.ok(later.some((m) => m[0] === 'split' && m[1] === 1 && m[4] === -1))
  assert.ok(!later.some((m) => m[0] === 'split' && m[1] === 2 && m[4] === -1))
})

test('each share must fit its own heir unless a right on the estate permits it', () => {
  const t = { ...liveTable(), edition: 4 as const }
  t.deck[2]!.extra = ['Gift']
  const s = replay(t, [['gift', 2, 1, 4], ['whole', 0, 1], ['end']]).at(-1)!
  assert.equal(figure(s, 1).traits.length, 5)
  figure(s, 2).uses = 1
  figure(s, 3).uses = 1
  const shares = () =>
    legal(t, s)
      .filter((m) => m[0] === 'split' && m[1] === 1 && m[2] === 2 && m[3] === 3)
      .map((m) => distribution(s, m).map((r) => r.traits.length))
  assert.deepEqual(shares(), [])
  t.deck[1]!.power = 'Balance'
  assert.ok(shares().length)
  for (const share of shares()) assert.deepEqual(share, [2, 2, 1])
  t.deck[1]!.power = 'Portion'
  assert.ok(shares().some(([a, b]) => a !== b))
})
