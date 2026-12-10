# Franchise Ladder — design notes & extension points

A text-first NHL-style front-office career sim. Plain HTML/CSS/JS, no build step. Everything (league, teams, players) is fictional.

## Layout
| File | Role |
|---|---|
| `js/data.js` | RNG (seeded, saved in state), money formatter, 32 fictional teams, `G.ROLES` table, name pools |
| `js/engine.js` | State, new game, league sim, finance, trade market, social (Chirp), free time, equity, save/load |
| `js/cards.js` | The card deck (`G.DECK`), effect actions (`G.ACT`), context fill, card draw |
| `js/career.js` | Career state machine: offers/job market, poaching + permission flow, weekly events, boss review, season rollover |
| `js/v2data.js` | v2 tables: team colours (`G.TC`), scouting regions, injury types, concession contractors, upgrades, partner jobs/traits |
| `js/v2core.js` | v2 engine: 23-man rosters + AHL/ECHL farm, lines/chemistry, real cap (LTIR, buried salary, dead cap), waivers, negotiation, arbitration/offer sheets, ELC slide, phone trades + leaks, scouting network + live draft, development, morale/promises, board objectives, owner control (cap table, 51%, loans, investors), business (tickets, concessions, budget, upgrades), action registry `G.AX`, softer meter checks, body-of-work review |
| `js/v2cards.js` | v2 card plugins: owner/business, slumps/streaks, agents, LTIR, leaked rumors, relationship cards |
| `js/v2life.js` | BitLife-style dating: meet (bar/friends/app), dates, move in, propose, wedding + prenup, kids, breakups/divorce |
| `js/ui.js` | V1 rendering, overlays, God Mode editor, delegated click handling (`data-a`); exports `G.uiH` hooks for v2 |
| `js/v2sandbox.js` | v2.2 sandbox rules: diminishing returns, cooldowns, soft fatigue, skip-ahead (`G.skip`) |
| `js/v2ui.js` | v2 UI: dashboard, crests, action phase, Team sub-tabs (roster/lines/pipeline/FA/scouting), draft room, love panel, cap table, business, recap, Android back (History API), swipe tabs/cards, haptics |
| `tools/sim.js` | Headless balance harness: `node tools/sim.js <role> <runs> <seasons> [age]` |
| `test.js`, `test-flows.js` | Playwright (system Chrome) full-season and targeted-flow tests |

State is one JSON object `G.S` stored in `localStorage` (`nhlsim_v2`; a V1 `nhlsim_v1` save is migrated by `G.v2ensure`, backed up to `nhlsim_v1_backup`, or reset with a notice if unreadable). Everything in it is plain data: dynamic cards, queue items and offers are serializable (card options use `fx` objects with an `act` name resolved through `G.ACT`).

## Core model
* **Person, not team.** `S.age`, `S.cash`, `S.stake` (personal equity), `S.energy/stress`, `S.fol` (Chirp followers), `S.legacy`, `S.contacts`.
* **Meters**: Owner, Locker, Fans, Media, Family. Any at 0 → consequence (`G.checkMeters`).
* **Hidden stats per role**: Performance, Reputation, Connections (`S.h`). They drive the boss review.
* **Roles** (`G.ROLES`): `videoCoach, asstCoach, ahlCoach, headCoach` (coach track), `scout, dirScout, agm` (front track), `gm, president, owner` (shared top), plus `heir`. Each has `tier`, `track`, `next`, `boss`.
* **Job tags**: every offer is `Up`, `Lateral` or `Down` (`G.tag`). Mid-season Up is usually allowed, Lateral usually blocked (`permAsk`); fired / contract-expired = free. Burned bridges (`S.burned`) shrink offers from good teams. Voluntary demotion (chase a Cup / rebuild rep) = Down offer; sets `S.job.demo` (weekly rep regen, ring bonus).
* **Season** = 26 regular weeks (3 games/week), deadline at week 18, 4 playoff rounds, then `G.review()` → promoted / kept / fired, `G.continueSeason()`.

## Extension points (build these next)
1. **Generic role/career state machine.** Add a role by adding an entry to `G.ROLES` and (optionally) a case in `G.review()` (the `switch(rl)` that builds promotion criteria). Offers, tags, bosses, pay and the ladder UI pick it up automatically. **Player role (post-V1):** add `G.ROLES.player` (tier 0, `track:'p'`) with its own season loop (ice time, contract, injuries, retirement), and a transition at retirement that sets `S.role` to `scout`/`agm`/etc. and carries over `S.legacy`, `S.cash`, `S.h.rep` and contacts (Lemieux-style player→owner arc: retire → front office → buy stake → owner).
2. **Exit-event system.** `G.fire(reason)` is the only exit today (sets `S.fired`, offers via `G.makeOffers(true)`). Generalize to `G.exit(kind, ctx)` with kinds `fired | retired | sold | forced_out | death`. The `S.fired` screen and review screen are already a "what now?" menu fed by `S.offers`.
3. **Card-deck plugins.** `G.DECK` is a plain array; a plugin file does `G.DECK.push({id,ti,ic,tx,t:[minTier,maxTier],tr,ro:[roles],c:S=>bool,w,o:[[label,fx,result]]})`. `fx` keys: meters `ow lk fn md fm`, `cash`/`cx` (personal, `cx` scales with tier), `tc` (team budget), `st`, `pf rp cn` (perf/rep/connections), `mod:[ratingDelta,weeks]`, `rel:[team,delta]`, `flag`, `leg`, `next:'cardId'`, `act:'name'` (see `G.ACT`). Add per-life-path decks (`ro` / `c` gating) without touching the engine.
4. **Selling the team (owner phase).** Data is ready: `team.ct = {own, partners:[{n,p,pers}], you}` is the cap table; `team.val` is valuation (moves with winning, TV, fans, market); `G.buyStake/sellStake` move percent between you and the owner. Add endings as exit events: *billionaire relocates it* (big cash, fans/city-memory hit, `team.mk` swaps), *local group keeps it* (smaller cash, legacy bonus), *forced out by the league* (probe flag + discount). Each outcome writes cash, `S.legacy`, `S.cityMemory`.
5. **Equity mechanics (mostly v2).** Sell slices for cash → partners gain board votes and meddle via `partnerMeddle`-style cards (pers = Meddler/Penny-pincher/Fan-boy/Schemer). Below 50% you can be outvoted/pushed out (an exit event). Partners can offer/demand buyouts (cards with `act:'buyout'`). V1 includes only: buy/sell a 0.1% slice, shown in net worth, plus a minority-partner card.
6. **Life outside hockey.** Personal-wealth hooks exist: `S.cash`, `G.netWorth()` (add assets: houses/cars/boats, stocks/crypto, restaurant/bar, `S.assets[]`), `S.contacts` (partner → marriage/prenup/alimony/kids; `S.flags.divorced`), `S.stress/energy` (burnout, vices, health), `S.age` (lifespan; `tags:['health']`), `S.fol` (fame, tell-all book, podcasts), `S.legacy` + `S.stake` (Hall of Fame voting, jersey/statue, foundation, city memory). Add an `S.life` module with its own deck. "Continue as your kid" = `S.name/age` swap + inherit `cash`, `stake`, `legacy` (the `heir` role already exists). Gambling on the league = a vice card with `act:'bet'` + suspension via `G.ACT.suspend`. Mayor/governor = new roles above `president` branching on `S.flags`. Buying a junior/minor team = a second `S.teams`-like entry with its own cap table.
7. **Arena revenue + concessions (post-V1).** `team.arena = {food, beer, conc}` already feeds `G.revLines()` (concessions line) and fan happiness (`beer` card). Add: concessions contracts bid out every few years to fictional contractors (Aramark/Levy/Delaware North-style): bids trade revenue share vs food quality, with a "local favorite" option; food quality + beer price feed fan happiness, attendance and revenue; kickback offers carry scandal / league-probe risk. Life paths: start a concessions company, or work for a contractor.
8. **TV deals** (V1): `team.tv = {rev, base, type}` is a revenue line and raises cap room (`S.capBonus`). Cards `tvLocal`, `streamBacklash`, `tvNational`.
9. **Foreign players** (V1): players have `nat`; overseas scouting route (`G.scoutAbroad/signAbroad`), visa delay/denial, homesick (`p.home`), language and KHL-return cards.
10. **God Mode** (V1): `ui.js:godOpen` edits any state field live and marks `S.ss.godUsed` (shows a "God Mode" badge on the season). v2: Owner start is open to everyone.

## v2 model (summary)
* **Sandbox actions (v2.2).** No weekly action cap. `G.AX` entries `{id,ic,t,d,en,ok(S),pick?,ui?,nav?,run}`; `G.doAX(id,k)` runs one. Per-action rules live in `js/v2sandbox.js`: repeats in one week get diminishing returns (`G.DIM` = 1, .6, .35, .15 on positive gains; side effects stay full), big actions have cooldowns in weeks (`G.CD`, `S.cd`), low energy halves effects and adds stress, and 3+ repeats add a little stress. Per-week counters are `S.wa`, reset by `G.apReset()` (legacy name; also advances `S.tk`). Time only moves when the player advances; `G.skip(mode)` (event / 4w / deadline / regEnd / season) stops early for cards, important injuries, offers, hot seat, warnings, dating events, deadline week, phase changes and the board review. Random deck draws are rare (~0.28/week); most cards are consequences queued by actions (`G.queueDyn`).
* **Balance.** `G.choose` scales card meter effects ×0.7 and clamps to −8..+10. Owner ≤15 → warning talk + hot seat; firing mid-season needs 3+ weeks at ≤3 *and* bad results. Season review uses body of work (60% this season, 40% last three) + objectives grade; first miss = "on notice", second = fired. Owners are never fired (control is lost via the cap table instead).
* **Rosters.** `p.lvl` = NHL/AHL/ECHL/JR. 23-man max, C5/W9/D7/G2 floors (`G.comp`). Waivers: `G.wvExempt` (age/games); claims by AI teams. LTIR excludes salary up to `G.ltirRelief`. Buried AHL salary over $1.15M counts. Buyouts: week 0 only, ⅓ salary for 2× years.
* **Sim.** Team rating = weighted lines (F .55 / D .25 / G .20) + chemistry (`S.chem`) + morale + form; Poisson goals.
* **Owner.** `G.control()` = your % + investor group + family trust. 51% → owner via board vote card; below 51% → back to president.
* **Life.** `S.love = {status, deck, ...}`; partner is a contact with `k:'partner'`. Divorce costs 35% cash (15% with prenup).
* **God Mode** edits special teams, ticket price, budget, investor group, debt, partner relationship; buttons reveal prospects, max morale, heal, ensure control, meet someone, clear cooldowns, pass objectives.

## Balance knobs
`G.revLines` (revenue), `G.val/base` (player value), `G.authority`, `G.review` thresholds, `G.makeOffers`, card `fx` numbers. All in plain code; no tuning tables to hunt.

`tools/sim.js` prints fired/promoted rates per start level; `G.choose` scale/clamp, `G.checkMeters` thresholds, `G.review` body-of-work weights, `G.DIM`/`G.CD` (sandbox rules), the low-rung promotion pace (2 seasons per rung) in `G.review`, `G.pollCards` draw rate, `G.cashScale`.
