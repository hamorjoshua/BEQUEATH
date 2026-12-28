# Bequeath design notes

## Passing the estate

Four figures start in age order in a household of five seats. Two more are visible in the cradle. Each starts with a color, an emblem, one inscription on a specific trait and a finite number of uses. An inherited trait keeps its original identity, including all its abilities. Nobody may hold two traits of the same name.

Once per figure per turn, spend one use to activate an ability or inspect the cradle as far as the figure’s trait count. Looking requires at least two traits and two waiting figures. Bring one to the front. Once per turn two unused figures may marry and exchange traits they each lack. Both spend a use. Once per turn you may also pay one renown to renounce a trait while keeping at least one.

Each turn permits one early bequest. A figure with no uses left must pass immediately after the current action finishes. Resolve ties oldest first. Forced transfers leave the voluntary bequest available. Only figures with a use left can inherit.

- **Whole estate.** Tap a member and then a highlighted heir. All the traits must fit.
- **Division.** For three or more traits choose a named pair. The estate title and both heirs stay visible together. Each heir needs a nonempty share, and exactly one trait goes unclaimed. Tap each trait’s destination. The closest legal swap fills any resulting gap. Review the updated columns, unclaimed trait and total before committing. The arrows also enumerate every legal partition for this pair.
- **No heirs.** If neither route works, all the traits go unclaimed.

Earn one per trait passed plus any bonuses on transferred tokens. A figure receiving a trait retains its own remaining uses and action status. The family record keeps one branch for each finished estate, with the turn, recipients and tokens. An unclaimed trait can later be reclaimed without erasing its history. Each transfer uses the same partition for the preview, gain, allocation and record.

End turn ages the eldest by a use. Resolve any death, seat one figure if possible and refresh the household. At ten unclaimed traits the house loses, even when the same transfer reaches the target. Otherwise reaching the target wins. A shortfall with fewer than two figures left in the household and cradle loses.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a ten-ability edition. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds a scoring ability to a figure’s printed trait for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## What the bot can establish

The planner evaluates the immediate renown, fit of the resulting estate, the recipients’ remaining uses and space in the household. It sees the public figures and the cradle preview. A simultaneous tenth loss cannot qualify as a win.

To regenerate the bank run `node scripts/rank.ts > candidate.ts` outside the app and compare with `src/catalogue.ts`. For each seed the script samples 30 trials with different decision seeds, ranks their peak scores and sets targets near the 8th through 78th percentiles in ten-point steps. Each target must exceed the last and the total span must be at least eight points. Reject a deal if the hardest threshold exceeds the best demonstrated score or if the best line can still beat the lowest threshold without text. The test suite replays a legal winning guide at all 1,536 shuffle and rank combinations.

Run `node scripts/benchmark.ts` for ten other decision seeds per shuffle. Each of the 1,920 trials contributes to all eight thresholds. **Read** uses the legal moves and values on the printed cards. **Unread** replays decisions planned on plain faces, with the real card text still resolving. **Plain** disables abilities for both planning and scoring. Targets stay fixed throughout.

| Rank | Read | Unread | Plain |
| ---: | ---: | ---: | ---: |
| 1 | 91.8% | 66.9% | 41.5% |
| 2 | 83.1% | 52.8% | 22.7% |
| 3 | 72.2% | 39.4% | 13.5% |
| 4 | 63.4% | 30.5% | 8.1% |
| 5 | 53.4% | 23% | 4.6% |
| 6 | 42.8% | 16% | 2.6% |
| 7 | 33.4% | 10.9% | 1.1% |
| 8 | 23.8% | 6.9% | 0.5% |

The 192 rank 8 guides divided 1,382 estates and transferred 294 intact. In 1,472 transfers the donor held at least one token from another figure. These counts reflect the planner’s preference for repeated division. Watch whether a human player can follow the resulting family record.

The guide selector sees the complete trial results. The benchmark uses the same shuffles and planner family with different decision seeds. Filtering explicitly favors guides that rely on text. These comparisons measure this policy on this bank. They cannot establish human difficulty, prove that every winning route requires an ability or predict results for another bot. A run with extra abilities can be easier.

## Extending the cards

Add a named entry with rules text and a typed effect to the book in `src/cards.ts`. The registry supplies the power names and descriptions. Use an existing action or a scoring function on the carrier token. The scoring function sees the type of division, estate and share size, provenance and uses left. Combining these effects needs no change to the move engine. A genuinely new type of move still needs legality, resolution and controls. Include new cards in a new print run and version its catalogue before shipping it. Keep old seeds and print runs readable for saves.

## Appendix · Original practice rules

The rest of this document describes the eight fixed studies and the original saved run only. The old printed targets and blank guides belong to that mode.

### The household

Four of twelve figures begin seated in age order. Show the next two in the cradle. The house has five seats. Each figure starts with a color, an emblem and two to four uses. A trait is a physical token that can carry an inscription. Equal names on different tokens still count as duplicates within a single estate.

Act once per figure each turn. Spend one use on an active ability or inspect as many waiting figures as you hold traits and move one to the front. Looking ahead requires at least two traits and two waiting figures. Once per turn two unused figures may spend one use each to marry and exchange traits. They must both lack the trait they receive before the exchange.

You may also renounce one trait per turn at the cost of one renown. Keep at least one trait. One figure may pass its estate voluntarily each turn. Neither decision requires an unused figure.

### Succession

At zero uses, complete the action and settle the estate immediately. Resolve simultaneous deaths oldest first. No dying figure can inherit. A forced bequest leaves your voluntary allowance intact. End the turn by aging the oldest remaining figure one use, even if it has acted. Finish any succession, fill one vacancy from the cradle, then refresh actions.

Pass everything intact to a seated heir with no duplicates, or lose one trait and divide the rest between two heirs. Each must take at least one. If neither route works, all traits go unclaimed. Each passed trait earns one renown. Ten unclaimed traits loses even on a scoring move that reaches the target. Below target, fewer than two figures left in the house and cradle combined also loses.

On turn three of the Deal 01 guide, Elm holds Blue and Red. Briar already holds Blue. Dawn and Fern each have Red. Drop Red, send Blue to Dawn and send the other four traits to Briar. At turn end Briar passes six traits to Fern.

### Inscriptions

**One heir** enables Foster, Endow and Legacy. Raise the next figure into an open seat, grant another figure a use or collect one extra per Legacy on a whole transfer of at least four traits.

**Many heirs** enables Gift, Reclaim and Balance. Gift moves one trait for no renown. Reclaim retrieves an unclaimed trait. Each transferred Balance adds two on an equal split. A figure’s own uses and action limit apply to every inherited ability.

In a run, choose Legacy, Gift or Endow after Deal 01. Trading after Deal 02 pairs Foster and Balance. Look for an opportunity to bring in a second compatible heir just before a forced division.

### What to test next

On blank cards without division or renunciation, totals grow by twos. Ten unique traits allow at most five figures in one intact lineage. Even perfect compatibility gives at most 20 + 20 + 2 = 42 renown from twelve figures. Deals 02–08 exceed that bound. Watch whether players can plan the first sacrifice before a death forces their hand.

### Deal catalogue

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
