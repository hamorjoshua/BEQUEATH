# Bequeath design notes

## The household

Four of twelve figures begin seated in age order. Show the next two in the cradle. The house has five seats. Each figure starts with a color, an emblem and two to four uses. A trait is a physical token that can carry an inscription. Equal names on different tokens still count as duplicates within a single estate.

Act once per figure each turn. Spend one use on an active ability or inspect as many waiting figures as you hold traits and move one to the front. Looking ahead requires at least two traits and two waiting figures. Once per turn two unused figures may spend one use each to marry and exchange traits. They must both lack the trait they receive before the exchange.

You may also renounce one trait per turn at the cost of one renown. Keep at least one trait. One figure may pass its estate voluntarily each turn. Neither decision requires an unused figure.

## Succession

At zero uses, complete the action and settle the estate immediately. Resolve simultaneous deaths oldest first. No dying figure can inherit. A forced bequest leaves your voluntary allowance intact. End the turn by aging the oldest remaining figure one use, even if it has acted. Finish any succession, fill one vacancy from the cradle, then refresh actions.

Pass everything intact to a seated heir with no duplicates, or lose one trait and divide the rest between two heirs. Each must take at least one. If neither route works, all traits go unclaimed. Each passed trait earns one renown. Ten unclaimed traits loses even on a scoring move that reaches the target. Below target, fewer than two figures left in the house and cradle combined also loses.

On turn three of the Deal 01 guide, Elm holds Blue and Red. Briar already holds Blue. Dawn and Fern each have Red. Drop Red, send Blue to Dawn and send the other four traits to Briar. At turn end Briar passes six traits to Fern.

## Inscriptions

**One heir** enables Foster, Endow and Legacy. Raise the next figure into an open seat, grant another figure a use or collect one extra per Legacy on a whole transfer of at least four traits.

**Many heirs** enables Gift, Reclaim and Balance. Gift moves one trait for no renown. Reclaim retrieves an unclaimed trait. Each transferred Balance adds two on an equal split. A figure’s own uses and action limit apply to every inherited ability.

In a run, choose Legacy, Gift or Endow after Deal 01. Trading after Deal 02 pairs Foster and Balance. Look for an opportunity to bring in a second compatible heir just before a forced division.

## What to test next

On blank cards without division or renunciation, totals grow by twos. Ten unique traits allow at most five figures in one intact lineage. Even perfect compatibility gives at most 20 + 20 + 2 = 42 renown from twelve figures. Deals 02–08 exceed that bound. Watch whether players can plan the first sacrifice before a death forces their hand.

## Deal catalogue

Each guide is a replayable winning line. The search that supplied it knew the deck order. The guide scores are lower bounds on possible best scores. Human difficulty is unmeasured.

| Deal | Target | Blank guide |
| --- | ---: | ---: |
| 01 | 38 | 39 |
| 02 | 45 | 50 |
| 03 | 46 | 51 |
| 04 | 44 | 45 |
| 05 | 45 | 47 |
| 06 | 46 | 50 |
| 07 | 47 | 48 |
| 08 | 44 | 45 |

The test suite replays each deck blank and with every three-of-six selection. It also checks all nine paths through the reward choices, saved moves and 300 seeded games with inscriptions. Before changing a deck, update its guide and the score assertion together. Card IDs in the code start at zero. Printed serials start at 01.
