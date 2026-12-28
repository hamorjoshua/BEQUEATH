# Bequeath design notes

## Passing the estate

Four figures start in age order in a household of five seats. Two more are visible in the cradle. Each starts with a color, an emblem, one inscription on a specific trait and a finite number of uses. An inherited trait keeps its original identity, including all its abilities. Nobody may hold two traits of the same name.

Once per figure per turn, spend one use to activate an ability or inspect the cradle as far as the figure’s trait count. Looking requires at least two traits and two waiting figures. Bring one to the front. Once per turn two unused figures may marry and exchange traits they each lack. Both spend a use. Once per turn you may also pay one renown to renounce a trait while keeping at least one.

Each turn permits one early bequest. An heir who receives Birthright and still holds that slip may make another bequest on the same turn. A figure with no uses left must pass immediately after the current action finishes. Resolve ties oldest first. Forced transfers leave the voluntary bequest available. Only figures with a use left can inherit.

- To **pass intact**, tap a member and then a highlighted heir. One shared trait is legal for one or two incoming traits. For three or more, the donor must hold Legacy or the heir must hold Keepsake to replace a match. A transfer without a match always works. The heir surrenders their existing copy with its inscription to the unclaimed pile and takes the incoming copy. Two matches prevent this transfer. Check the surrendered slip and the loss count before committing.
- To **divide** three or more traits, choose a named pair. The estate title and both heirs stay visible together. Each heir needs a nonempty share and normally one trait goes unclaimed. With Portion on the estate, you can divide as few as two traits with no loss. You may still choose to lose a trait when dividing three or more. Tap each trait’s destination. The closest legal swap fills any resulting gap. Review the updated columns, unclaimed trait and total before committing. The arrows also enumerate every legal partition for this pair.
- If neither route works, all the traits go unclaimed.

Each trait passed earns 1 renown. Passing intact adds 1 if the donor still holds every slip of a previous intact inheritance of at least two traits. Balance adds 1 for equal shares and Vigil adds 1 when its heir has one use left. All bonuses combined, including continuity, are capped at one per two traits passed and two per estate. Four passed traits can therefore earn 4, 5 or 6. The preview separates the base from the bonus.

Every inscription appears on a separate row beside its trait. Dowry moves a compatible trait from another figure who can spare it. Covenant exchanges a held trait for an unclaimed one, including a different copy with the same name. Seniority moves a figure to the front of the household so they age next. Each action costs one use. Moving a trait carries its rights with it.

Open **Family tree** above the house or from a selected figure. Choose a slip to follow its path from the original portrait through each transfer, including marriage, gifts, surrender and reclamation. Tap a portrait to see incoming estates and the recipients of each share. The family contains only seated and finished figures. The path is reconstructed from saved decisions on resume and undo.

End turn ages the eldest by a use. Resolve any death, seat one figure if possible and refresh the household. At ten unclaimed traits the house loses, even when the same transfer reaches the target. Otherwise reaching the target wins. A shortfall with fewer than two figures left in the household and cradle loses.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and assigns printed abilities from a pool of thirteen abilities. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order. New ranked saves record edition 3. Earlier saves retain their own catalogue, rules, inscriptions, rewards and guide decisions. Unversioned ranked saves use the first edition. The original practice puzzles remain separate.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds an ability to a figure’s printed trait for the rest of the run. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## Difficulty and card text

The third edition planner compares the six most promising transfers, including the next possible inheritance, and values the rights an heir will carry forward. It can use claims, gifts, promotions and exchanges. It skips marriage, Endow and looking further into the cradle. The decision function receives only the visible board with the public cradle preview. The second edition uses its original planner. The comparison across editions includes changes in both rules and strategy.

To regenerate the catalogue run `node scripts/rank.ts > candidate.ts` and compare with `src/catalogue.ts`. The generator uses 14 trials of the earlier policy to anchor the opening and 36 trials of the planner to set the upper targets. Rank 8 takes the demonstrated peak. Targets increase strictly across at least 14 points. Reject a guide if its exact line still wins Rank 1 when all inscriptions are removed. Each selected guide passes at least two estates intact and divides at least one. The planner then gets the same 36 decision seeds on the stripped deck to find other routes. Discard a candidate if any of those routes reaches the full Rank 8 target.

Tests replay winning guides for every shuffle at all eight ranks (1,536 combinations). For each of the 192 Rank 8 guides, at least one move becomes illegal if you remove the print from the very same position. This checks a change to legal play separately from the effect on score.

Run `node scripts/benchmark.ts` for five different decision seeds per shuffle, excluded from catalogue generation. Each row includes 960 attempts. **Previous** plays the second edition with its own decks and targets. **Read** uses the new rules and print. **Unread** plans on a blank public position and resolves moves with effects active. If the chosen move is unavailable, it uses the first legal move. This happened 2 times. **Plain** removes the effects entirely. **Earlier policy** plays the third edition with the simpler heuristic.

| Rank | Previous | Read | Unread | Plain | Earlier policy |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 98.2% | 98.0% | 96.5% | 96.4% | 88.0% |
| 2 | 95.2% | 96.4% | 92.4% | 92.4% | 77.5% |
| 3 | 90.6% | 94.3% | 88.3% | 87.9% | 65.2% |
| 4 | 83.3% | 88.3% | 74.8% | 73.9% | 40.1% |
| 5 | 76.3% | 78.5% | 59.4% | 58.6% | 28.1% |
| 6 | 50.8% | 51.7% | 31.7% | 30.7% | 9.3% |
| 7 | 26.4% | 20.4% | 8.4% | 8.0% | 1.3% |
| 8 | 6.8% | 2.9% | 0.1% | 0.1% | 0.0% |

With decision noise removed, the planner won 14 of 192 previous Rank 8 deals and 15 of 192 current deals. This check shows how sensitive the result is to the way the planner chooses between moves.

## What happened in play

The 192 Rank 8 guides earned **11,702 from traits and 907 from bonuses**. Bonuses supplied 7.2% of gross renown, down from 11,958 of 21,288 (56.2%). This comparison is before the cost of renouncing traits. The current guides also spent 307 renown on renunciations.

The guides passed 1,204 estates intact, divided 673 and left 16 unclaimed. The previous guides passed 931 intact and divided 898. The new guides used the right to replace a match on 666 large estates. They made 141 divisions without loss, 65 extra voluntary transfers with Birthright, 70 changes of seniority, 90 claims by Dowry and 16 trades with the unclaimed pile.

In the separate 960 trials, 4,727 estates passed intact, 3,447 were divided and 1,207 went unclaimed. Traits supplied 44,716 renown and bonuses 3,260. A preliminary catalogue that checked only whether stripping the winning line broke it gave 2.6% at Rank 8 both with and without reading. The extra blank-deck search selects for deals that reward the printed rights. The final results depend on that selection.

The selector sees completed games. The benchmark includes wins and losses on the same selected catalogue, using other decision seeds within the same family of planners. Human players, independent bots and players with run rewards may perform differently. The test of a particular route leaves open the possibility of other winning lines.

## Extending the cards

Add a named entry with rules text and a typed effect to the book in `src/cards.ts`. The registry supplies the power names and descriptions. Use an action, a replacement right, permission for a further transfer or lossless division, or a scoring function on the carrier token. The scoring function sees the type of division, estate and share size, provenance and uses left. Combining these effects needs no change to the move engine. A genuinely new type of move still needs legality, resolution and controls. Include new cards in a new print run and version its catalogue before shipping it. Keep old seeds and print runs readable for saves.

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
