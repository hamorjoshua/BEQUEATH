# Bequeath

Each heir can normally take as many traits in one share as they have uses left. Spend a use now and the next inheritance may no longer fit. Receiving an estate costs no uses.

Each figure starts with an inheritance right on one trait and a household action on the other. Divide the estate and the two can go to different heirs. Legacy can keep an entire estate together. Endow can make room for one more trait.

Tap a figure to inspect its abilities and see who can inherit. **Divide** compares both shares. **Family tree** follows a trait through successive hands. Earn one renown per trait passed. Reach the target before ten traits go unclaimed.

## Play

A new game draws from **192 verified shuffles**. Every card carries text. Choose a starting rank under **Deals**. The eight ranks raise the target on each shuffle. Retrying draws a different shuffle. During play, **Guide** demonstrates a separate example. Once a deal ends the guide can show its own solution. Undo stops at new information and the end of a live deal.

**New run** draws three different shuffles. Pick one of three extra abilities after each of the first two wins. The chosen figure carries the extra action on its action trait in subsequent deals. Both printed abilities stay in play. Rank rises by two per stage, capped at 8. A loss ends the run.

**Practice** retains the original eight fixed puzzles, optional inscriptions and full undo. New ranked deals and runs use the fourth edition. Saves from the first three editions keep their cards, rules, rewards, targets and guides. A single deal, a run, a practice puzzle and a legacy run each have their own local save.

See [design and balance tests](DESIGN.md) for the rules, measurements and limitations.

## Running it

Node 22.18 or newer.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs what the build needs |
| `npm run dev` | Serves the game while it is being worked on, without the offline parts |
| `npm test` | Replays the guides at all eight ranks and runs the rule, save and frame tests |
| `node scripts/benchmark.ts` | Compares reading, ignoring and removing the abilities |
| `node scripts/benchmark.ts 5 192 10001` | Tests the same rules on 192 consecutive deals outside the catalogue |
| `npm run frame -- check` | Verifies the shared frame is unchanged |
| `npm run build` | Checks the types and builds into `dist/` |
| `npm run preview` | Serves that build, offline parts included |

Anything merged into `main` is tested, built and published at <https://hamorjoshua.github.io/BEQUEATH/>.

## Maintenance

- `src/cards.ts` defines the abilities. `src/stock.ts` fixes the print run and shuffling algorithm. `src/deals.ts` supplies the original templates and studies.
- `src/planner.ts` makes decisions on visible information. `scripts/rank.ts` generates `src/catalogue.ts` offline. The first edition uses `src/previous.ts` and `src/original.ts`. The second and third catalogues live in `src/second.ts` and `src/third.ts`. The current generator fixes all targets in `scripts/calibrate.ts` before looking for a demonstration. Keep previous print runs and catalogue indices stable when extending the card pool so old saves replay correctly.
- `src/session.ts` deals cards, offers rewards and validates saves. `src/game.ts` lists and applies legal moves.
- `src/main.ts` handles play, guides, saves and menus. The table and card movement live in `src/view.ts`, `src/pieces.ts`, `src/style.css` and `src/motion.ts`.
- `src/fonts` holds the digits 0–9 from Gelasio, with even heights and Georgia’s line metrics. They stand ahead of Georgia in `--serif`, whose own digits hang below the line. Gelasio is under the SIL Open Font License in the same folder.
- The [shared frame](src/frame/README.md) handles installation, updates, safe areas and offline assets. The game keeps its own saves under `bequeath:v1:` on the shared origin.

For an offline check, serve the production build, open it online and play one move. Wait for the worker to activate, go offline and reload. Verify the same position, then start a new deal while offline. On iPhone, check the installed app in portrait and landscape, including after reopening an update.
