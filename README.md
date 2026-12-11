# Franchise Ladder

A BitLife-style, text-first hockey front-office career sim (fictional league, teams and players). Climb from video coach / junior scout — or start as the owner's kid — through assistant GM, GM and president. Suzerain-style choice cards move five meters (Owner, Locker Room, Fans, Media, Family); a Drug-Wars buy-low/sell-high player market with a salary cap and an under-the-table route; 32 simulated teams with rival GMs who remember how you treated them.

Play: https://tundra-systems-afk.github.io/nhl-career-sim/

**v2:** sandbox weekly actions (no action-point cap; repeats pay less, big moves have cooldowns; advance or skip ahead when you choose), real 23-man rosters + AHL/ECHL pipeline, lines & chemistry, waivers/LTIR/arbitration/offer sheets, contract haggling, scouting network + live draft, morale & promises, board objectives, a real owner path (cap table, 51% control, loans), ticket/concession/budget business side, BitLife-style dating, team crests and colours, season recaps, Android back-gesture and swipe support.

No build step: open `index.html` or serve the folder statically. See `DESIGN.md` for extension points. Tests: `npm i && python3 -m http.server 8765 & node test.js gm 35 412 915 1 && node test-flows.js && node tools/sim.js gm 40 3` (needs Chrome).

## v2.4.3
- **Women on the dating app:** the player is a man seeking women. Matches, partners, spouses and exes are women (female names, she/her, female avatars). Profile cards read "Woman, 27" and carry a short bio. Old saves with male partners are repaired on load. Tested over 40 seeds with no he/him in love text.
- **Story-feed core loop** (structure from `docs/bitlife-teardown.md`, our own text, colors and art): the Hub is a feed with bold "Season / Week / Age" headers, newest at the bottom. The bottom bar is Career (Front Office for owners and the Owner's Kid), Money, a big green **+ Week** circle that advances time, People and Activities. Five labeled stat bars with percentages sit under it (Happiness, Reputation, Locker room or Influence, Fans, Owner or Dad's trust). Name and title top-left, cash in green top-right.
- **Pop-ups in three frames:** choice (orange-red border, slanted category ribbon, cyan title, blue full-width buttons, "Surprise me" dice link), result (blue border, tap anywhere), info (red border, red X, green OK).
- **Full-screen list menus** under the name and cash strip, three levels at most: grey section headers, emoji + cyan title + grey subtitle, chevron for a submenu or three dots for a direct action, locked rows greyed with what unlocks them, purple footer actions. Career: team, staff room, job offers (list with pay, then a job pop-up with Apply), league, Chirp. People: partner, family, work and friends, each with a person page (conversation, compliment, gift, favor, harsh words) and "Check in with everyone". Activities: Quick picks, then Career, Team, Money, People, Life.
- **No energy, no action cap.** Do as much as you like each week. Repeating the same thing pays less the second time and slightly backfires from the third; big moves (pitch the owner, ask the GM for help, board and budget moves) are once a week.
- **Results stay:** action and event results are written into the feed, the toast lasts at least 9s and has Log and x, and Recent results is a scrollable log.
- **Fixed:** requirement lists no longer print the word "dot" (empty circle for unmet, check for met).
- **Tests and tools:** `node test-v243.js` (logic plus a 412px browser pass; needs `python3 -m http.server 8765`), `node tools/playtest.js <url> <label> 30` (taps, scrolls, hunts, vanished results), `node tools/shots243.js`. Before/after numbers are in `docs/playtest-*-v243.json`.

## v2.4.2
- **Authority gating:** every role has a real set of powers. Actions, staff suggestions and event options only appear when the role has the power. God Mode changes numbers only and no longer grants role powers (an opt-in "Sandbox: grant every role's powers" switch exists in the God Mode editor).
- **Owner's Kid:** starts as Intern (observe, learn, give your read, build trust). Titles are earned: Assistant to the GM (recommend moves to the GM, who decides), Director of Player Development (runs a department), board seat. Signing, trading and lineup calls need a real job. The Staff room is a learning room (Shadow and ask why, Give your read, Recommend it to the GM, Not now) with influence and staff trust. The path timeline shows what each title unlocks.
- **Money:** compact formatting everywhere ($1.2K, $3.4M, $61.5B, $1.2T). Typed amounts accept 65000000000, 65,000,000,000, 65B, 65 billion, 65bn, 1.5T, 500M, 250k, with a live preview. Applies to the God Mode starting cash and the editor's Set cash.
- **Next generation:** an owner's or president's adult child who is not interested can walk away; you can also continue as a kid who wants the team.
- **Money display:** the header shows 2 decimals at B and above ($65.12B) and the change since last week; tapping the cash amount opens a popover with the exact figure. The Me and Life finances show cash and net worth with full digits and commas, plus the exact weekly change in cash and net worth.
- **Icons:** remaining emoji in meters, tabs, Staff room cards and the Skip button are now thin-line SVG icons.
- **Tests:** `node test-v242.js`, `node test-v242-money.js`, `node test-layout.js` (412px overflow and tap targets), `node tools/bored.js [dir]` (boredom score per path). Design notes: `docs/design-study.md`.

## v2.4.1
- **Owner's Kid goal path:** school and junior ops intern (14-17), college and front-office assistant (18-21), team VP/board seat, then president or owner. Actions and events fit age and stage. Allowance, then stipend, then salary.
- **Hard age gates:** no bars, nightlife, alcohol or dating under 21; no romance under 18. Tested for ages 14-17 (`node test-v241.js`).
- **Money sliders with typed amounts** (2.5k, 1.2m) for stocks, crypto, insider tips, savings, giving, business investments, youth businesses, contract asks and takeover bids.
- **Dynamic story:** threads and NPC memory (promises, grudges, favors) come back across seasons. Event mix targets about 55% clearly good / 32% small wins / 13% setbacks, drifting a few points each season within clamps.
- **Career web:** side careers, sabbatical, resign with nothing lined up, fired and rebuild, buy out Dad, buy a rival franchise, family tree and line of succession, siblings with their own interests and share sales.
- **Regular income** for every stage, shown on the Hub and Me tab. Owner's Kid cannot be broke at 14 and can be disowned after repeated strikes.
- **Concierge look:** deep ink, champagne gold, Cormorant headings, thin-line SVG icons, option buttons instead of swipe cards.

## v2.4
- **Role fit:** every role sees only what that job controls. Trades (market, trade builder) for GM/President, pitches for AGM/Head coach; lines for the head coach (read-only for everyone else); signings for GM/AGM/President; owners set a GM mandate instead of trading. Cards, press questions and scheduled events are role-filtered with role-flavored versions (e.g. deadline week for video coaches, coaches, scouts, AGMs). New low-rung actions: pre-scouts, video sessions, clip packs, goalie review, line suggestions, D-pair drills, AHL deployment, call-up recommendations, pro scouting reports, cap planning, "ask the GM for help".
- **Players:** skater attributes (skating, shooting, passing, defense, physical, IQ) and goalie attributes (reflexes, positioning, rebound control, glove) drive OVR, develop/age per attribute; big color-tiered OVR badges everywhere; God Mode player editor.
- **Staff room:** assistant coach, trainer, capologist and scouts suggest one-tap moves your role can make.
- **Money:** role-scaled salary, playoff bonuses, endorsements and side gigs; homes (rent/buy/renovate/sell), cars, watches, lifestyle; stocks + index fund, crypto, small businesses, savings + ownership fund; charity, trips, gifts; monthly cash flow and full net worth on the Me tab. Start backgrounds (Broke / Working class / Comfortable / Trust fund) and God Mode starting bank.
- **Economy:** yearly inflation, salary cap growth (flat years, TV-deal jumps), pay and new contracts scale with the cap; old contracts keep their dollars.
- Tools: `tools/money.js <role> <runs> <seasons>` compares money strategies.
