# Bequeath design notes

## Passing the estate

Four figures start in age order in a household of five seats. Two more are visible in the cradle. Each starts with a color, an emblem, one inscription on a specific trait and a finite number of uses. An inherited trait keeps its original identity, including all its abilities. Nobody may hold two traits of the same name.

Once per figure per turn, spend one use to activate an ability or inspect the cradle as far as the figure’s trait count. Looking requires at least two traits and two waiting figures. Bring one to the front. Once per turn two unused figures may marry and exchange traits they each lack. Both spend a use. Once per turn you may also pay one renown to renounce a trait while keeping at least one.

Each turn permits one early bequest. A figure with no uses left must pass immediately after the current action finishes. Resolve ties oldest first. Forced transfers leave the voluntary bequest available. Only figures with a use left can inherit.

- To **pass intact**, tap a member and then a highlighted heir. One shared trait is legal. The heir surrenders their existing copy with its inscription to the unclaimed pile and takes the incoming copy. Two matches prevent this transfer. Check the surrendered slip and the loss count before committing.
- To **divide** three or more traits, choose a named pair. The estate title and both heirs stay visible together. Each heir needs a nonempty share, and exactly one trait goes unclaimed. Tap each trait’s destination. The closest legal swap fills any resulting gap. Review the updated columns, unclaimed trait and total before committing. The arrows also enumerate every legal partition for this pair.
- If neither route works, all the traits go unclaimed.

Each trait passed earns 1 renown. Pass intact for an extra 3 if the donor holds every original slip of a previous intact inheritance of at least two traits. This pays once per estate. The bonus follows the identity of the slips, so replacing a matching trait can break the line. Birthright compares the heir’s remaining uses with the donor’s, Seniority rewards the oldest other figure with a use left, and Portion rewards a share of exactly two traits.

Open **Family tree** above the house or from a selected figure. Choose a slip to follow its path from the original portrait through each transfer, including marriage, gifts, surrender and reclamation. Tap a portrait to see incoming estates and the recipients of each share. The family contains only seated and finished figures. The path is reconstructed from saved decisions on resume and undo.

End turn ages the eldest by a use. Resolve any death, seat one figure if possible and refresh the household. At ten unclaimed traits the house loses, even when the same transfer reaches the target. Otherwise reaching the target wins. A shortfall with fewer than two figures left in the household and cradle loses.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a pool of thirteen abilities. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order. New saves record edition 2. Unversioned ranked saves resume under the first edition, including reward offers and guide decisions. The original practice puzzles remain separate.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds a scoring ability to a figure’s printed trait for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## Difficulty and card text

The planner compares estate values, the loss budget and household actions. For five promising transfers it also prices an onward inheritance after aging or succession. It sees the household, past events and the public cradle preview. Its short search favors immediate succession over marriage and gifts. The decision function receives a new public projection on each move. It has no deck seed, solution or threshold.

To reproduce the 192 shuffles, run `node scripts/rank.ts > candidate.ts` and compare with `src/catalogue.ts`. Fourteen trials of the earlier policy anchor the opening ranks. Eighteen trials of the new planner set the upper targets. Rank 8 takes the highest demonstrated peak. Require strictly increasing targets spanning at least 14 points. Reject the guide if it can still beat Rank 1 with all text stripped. The selected guide must pass at least two estates intact and divide at least one. The tests replay winning guides at all 1,536 combinations of shuffle and rank.

Run `node scripts/benchmark.ts` for five other decision seeds per shuffle. All 960 attempts contribute to each rank. **Before** uses the new planner on the previous rules, decks and targets. **Read** uses that planner on the revised game. **Unread** plans on blank cards and replays those decisions with the printed effects still in force. **Plain** also removes the effects from scoring. **Earlier planner** runs the earlier policy on the revised game, with support for the available moves.

| Rank | Before | Read | Unread | Plain | Earlier planner |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 98.5% | 98.2% | 69.3% | 42.4% | 88.6% |
| 2 | 95.9% | 95.2% | 55.6% | 27.0% | 74.9% |
| 3 | 91.8% | 90.6% | 45.2% | 18.5% | 62.7% |
| 4 | 88.3% | 83.3% | 33.3% | 9.4% | 46.3% |
| 5 | 83.0% | 76.3% | 26.9% | 6.3% | 37.4% |
| 6 | 76.3% | 50.8% | 12.9% | 2.1% | 16.1% |
| 7 | 68.0% | 26.4% | 6.1% | 1.3% | 7.0% |
| 8 | 58.1% | 6.8% | 1.0% | 0.0% | 1.6% |

A second check removes random variation in the planner’s scores. It won 141 of 192 previous Rank 8 deals and 14 of 192 revised deals.

## What happened in play

The previous guides made 294 intact transfers and 1,382 divisions. The new guides made **931 intact transfers and 898 divisions**. Of the intact transfers, 585 displaced an old slip and 520 earned the continuation bonus. Both can happen together.

Across the 960 separate Rank 8 attempts, 4,456 estates went to one heir and 4,044 were divided. Another 1,033 estates had no legal heir. Among the intact estates, 2,464 cost the heir a matching slip and 2,340 earned the bonus. These frequencies describe the tested planner. In particular, it rarely made a gift.

The guide selector sees the final scores. The additional trials include wins and losses, use different decision seeds and share the same catalogue and planner family. These are repeated trials on selected decks. They cannot establish human difficulty, predict another bot’s win rate or prove that every winning route needs an ability. Run rewards can lower difficulty.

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
