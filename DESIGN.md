# Bequeath design notes

## Passing the estate

Four figures start in age order in a household of five seats. Two more are visible in the cradle. Each starts with a color, an emblem and a finite number of uses. One trait carries an inheritance right and the other a household action. They can pass to different people. An inherited trait keeps its original identity, including all its abilities. Nobody may hold two traits of the same name.

Once per figure per turn, spend one use to activate an ability or inspect the cradle as far as the figure’s trait count. Looking requires at least two traits and two waiting figures. Bring one to the front. Once per turn two unused figures may marry and exchange traits they each lack. Both spend a use. Once per turn you may also pay one renown to renounce a trait while keeping at least one.

**An heir can normally receive one trait per remaining use in a single share.** Count incoming traits, including replacements. Traits already held do not count against this limit, and receiving spends no uses. A figure with two uses can take both slips of an intact estate. Spend one use on a Gift first and that figure can take only one slip. An Endow from another figure would restore the second place.

Each turn permits one early bequest. An heir who receives Birthright and still holds that slip may make another bequest on the same turn. A figure with no uses left must pass immediately after the current action finishes. Resolve ties oldest first. Forced transfers leave the voluntary bequest available. Only figures with a use left can inherit.

- To **pass intact**, tap a member and then a highlighted heir. One or two incoming traits can replace one match if the estate fits. For larger estates, replacing a match requires permission. The old copy goes unclaimed with its inscription. Two matches always block the transfer.
- To **divide**, choose two named heirs. Give each at least one trait without duplicating any they hold. Check each share against its own heir’s uses. Normally one trait goes unclaimed, so the estate needs at least three. Tap a destination to adjust the division. The arrows cycle through legal partitions for that pair. Both heirs, the loss and the total stay in the preview.
- When neither route is possible, the entire estate goes unclaimed.

| Right | What it allows |
| --- | --- |
| Legacy on the donor | Pass any size intact and replace one match. |
| Keepsake on the heir | Receive any size intact and replace one match. |
| Vigil on the donor | Pass any size intact and replace one match when the heir has exactly one use left. |
| Birthright on the donor | Pass any size intact under the usual matching rules. The heir taking this slip can pass again this turn. |
| Balance on the donor | Divide into equal shares even if one or both heirs lack enough uses. |
| Portion on the donor | Ignore both limits in a division. You may keep every trait in play, even with just two traits. |

Each trait passed earns 1 renown. Passing intact adds 1 if the donor still holds every slip of a previous intact inheritance of at least two traits. Passing the Balance slip in an equal division adds 1. Passing the Vigil slip to an heir with one use adds 1. All bonuses combined, including continuity, are capped at one per two traits passed and two per estate. Four passed traits can therefore earn 4, 5 or 6. The preview separates the base from the bonus.

Every inscription appears on a separate row beside its trait. Dowry moves a compatible trait from another figure who can spare it. Covenant exchanges a held trait for an unclaimed one, including a different copy with the same name. Seniority moves a figure to the front of the household so they age next. Each action costs one use. Moving a trait carries its rights with it.

Open **Family tree** above the house or from a selected figure. Choose a slip to follow its path from the original portrait through each transfer, including marriage, gifts, surrender and reclamation. Tap a portrait to see incoming estates and the recipients of each share. The family contains only seated and finished figures. The path is reconstructed from saved decisions on resume and undo.

End turn ages the eldest by a use. Resolve any death, seat one figure if possible and refresh the household. At ten unclaimed traits the house loses, even when the same transfer reaches the target. Otherwise reaching the target wins. A shortfall with fewer than two figures left in the household and cradle loses.

## Shuffles, ranks and runs

The live catalogue has 192 entries. Each shuffles one of eight original card sets and draws from a pool of thirteen abilities. Each group of six figures receives the six rights in shuffled order. The household actions cycle independently in groups of seven. A local bag draws without replacement. The catalogue is finite and its orders can recur in later cycles. The game saves the deal, starting rank, reward choices and move list. Reloading restores the same game. A fresh attempt draws another order. New ranked saves record edition 4. Earlier saves retain their own catalogue, rules, inscriptions, rewards and guide decisions. Unversioned ranked saves use the first edition. The original practice puzzles remain separate.

In a three-deal run, each new stage adds two ranks up to rank 8. Offers depend on the draw and previous choice. A reward adds an action to the chosen figure’s action slip in each remaining deal. The trait name can change with the deal. The same recipient cannot receive both rewards, and no reward duplicates the recipient’s print. The reference line stays legal. A reward can bring victory forward.

## How much does reading change?

The third edition let a player pass large estates without reading most of the text. Its planner won 88.3% at Rank 4 with cards and 73.9% with the abilities removed. In an earlier unfiltered trial both reading and ignoring text won 2.6% at Rank 8. Screening deals for failure on a blank deck obscured that problem.

The current planner compares six promising transfers and the next estate the household could pass. It considers Endow as well as claims, gifts, changes of seniority and exchanges. It skips marriage and deeper looks into the cradle. The decision function sees the household and public cradle preview. It receives no deck seed, solution or target.

### How to reproduce the comparison

1. Run `node scripts/rank.ts > candidate.ts` and compare the result with `src/catalogue.ts`. Every seed from 1 through 192 appears once, in order. For each seed, `scripts/calibrate.ts` uses 36 trials with full card text. Rank 4 starts at the sixth lowest peak. Rank 8 takes the highest peak. Earlier targets are adjusted to keep all eight strictly increasing. The controls have no part in setting targets or choosing decks.
2. With the deck and targets fixed, the guide must win using at least one move that needs a printed ability. Replaying the same line on a blank deck must also fail to reach Rank 1. The generator looked for a different winning line on one of the 192 deals. It keeps the original seed and all eight targets or stops with an error. It never selects for a particular move count. Tests replay all 1,536 deal and rank combinations.
3. Run `node scripts/benchmark.ts` for five new decision seeds per shuffle, 960 attempts in all. Each attempt counts against every target it reaches. **Read** plans and plays with text. **Unread** plans with text hidden and resolves moves on live cards. It uses the first legal move if its choice is unavailable (113 substitutions). **Plain** removes all abilities for planning and play. **Previous** uses the third edition’s own rules, planner, deals and targets.

| Rank | Previous | Read | Unread | Plain |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 98.0% | 99.6% | 85.5% | 82.4% |
| 2 | 96.4% | 98.2% | 72.1% | 67.3% |
| 3 | 94.3% | 92.7% | 51.1% | 44.5% |
| 4 | 88.3% | 84.5% | 32.3% | 26.8% |
| 5 | 78.5% | 76.0% | 17.9% | 13.5% |
| 6 | 51.7% | 52.3% | 4.5% | 2.1% |
| 7 | 20.4% | 27.6% | 1.0% | 0.7% |
| 8 | 2.9% | 3.9% | 0.0% | 0.0% |

### Check on separate deals

Run `node scripts/benchmark.ts 5 192 10001` for seeds 10,001 through 10,192. Every deal gets the same target calculation. This run skips the search for a more instructive guide. The unread planner needed 117 substitutions across the 960 attempts.

| Rank | Read | Unread | Plain |
| ---: | ---: | ---: | ---: |
| 1 | 99.4% | 90.4% | 88.0% |
| 2 | 97.7% | 81.0% | 76.6% |
| 3 | 92.3% | 57.3% | 51.5% |
| 4 | 82.3% | 37.2% | 29.5% |
| 5 | 71.9% | 20.5% | 15.5% |
| 6 | 48.9% | 4.4% | 2.9% |
| 7 | 28.2% | 0.4% | 0.4% |
| 8 | 4.1% | 0.0% | 0.0% |

Turning off decision noise changes the Rank 8 result. The planner won 17 of the 192 catalogue deals and 14 of the 192 separate deals. The same family of planners sets targets and evaluates them. These are simulations with public information. A different strategy or a player with run rewards may do better. An example route that needs a card does not rule out other winning routes.

## What happened in play

The 192 Rank 8 guides passed 1,200 estates intact, divided 646 and left 29 unclaimed. An inherited right allowed **919 intact transfers and 484 divisions** to exceed an heir’s ordinary limit. Of the divisions, 246 passed every trait. Birthright enabled 156 extra voluntary transfers.

Traits contributed **11,543 renown** and bonuses 1,068. Traits accounted for 91.5% of the total before the cost of 223 renunciations. The third edition earned 92.8% from traits. The separate 960 attempts on the catalogue passed 4,586 estates intact and divided 3,310. They earned 43,087 from traits and 3,651 from bonuses.

The abilities see uneven use. In those 960 attempts the planner used Foster 1,337 times and Endow just 13. Endow can open an inheritance, but the planner rarely values it above the alternatives.

## Extending the cards

Add a named entry with rules text and a typed effect to the book in `src/cards.ts`. The registry supplies the power names and descriptions. Combine an action, a replacement right, a size exception for intact or divided estates, permission for a further transfer or lossless division, or a scoring function on the carrier token. The scoring function sees the type of division, estate and share size, provenance and uses left. Combining these effects needs no change to the move engine. A genuinely new type of move still needs legality, resolution and controls. Include new cards in a new print run and version its catalogue before shipping it. Keep old seeds and print runs readable for saves.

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
