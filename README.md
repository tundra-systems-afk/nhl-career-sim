# Franchise Ladder

A BitLife-style, text-first hockey front-office career sim (fictional league, teams and players). Climb from video coach / junior scout — or start as the owner's kid — through assistant GM, GM and president. Suzerain-style choice cards move five meters (Owner, Locker Room, Fans, Media, Family); a Drug-Wars buy-low/sell-high player market with a salary cap and an under-the-table route; 32 simulated teams with rival GMs who remember how you treated them.

Play: https://tundra-systems-afk.github.io/nhl-career-sim/

**v2:** sandbox weekly actions (no action-point cap; repeats pay less, big moves have cooldowns; advance or skip ahead when you choose), real 23-man rosters + AHL/ECHL pipeline, lines & chemistry, waivers/LTIR/arbitration/offer sheets, contract haggling, scouting network + live draft, morale & promises, board objectives, a real owner path (cap table, 51% control, loans), ticket/concession/budget business side, BitLife-style dating, team crests and colours, season recaps, Android back-gesture and swipe support.

No build step: open `index.html` or serve the folder statically. See `DESIGN.md` for extension points. Tests: `npm i && python3 -m http.server 8765 & node test.js gm 35 412 915 1 && node test-flows.js && node tools/sim.js gm 40 3` (needs Chrome).

## v2.4
- **Role fit:** every role sees only what that job controls. Trades (market, trade builder) for GM/President, pitches for AGM/Head coach; lines for the head coach (read-only for everyone else); signings for GM/AGM/President; owners set a GM mandate instead of trading. Cards, press questions and scheduled events are role-filtered with role-flavored versions (e.g. deadline week for video coaches, coaches, scouts, AGMs). New low-rung actions: pre-scouts, video sessions, clip packs, goalie review, line suggestions, D-pair drills, AHL deployment, call-up recommendations, pro scouting reports, cap planning, "ask the GM for help".
- **Players:** skater attributes (skating, shooting, passing, defense, physical, IQ) and goalie attributes (reflexes, positioning, rebound control, glove) drive OVR, develop/age per attribute; big color-tiered OVR badges everywhere; God Mode player editor.
- **Staff room:** assistant coach, trainer, capologist and scouts suggest one-tap moves your role can make.
- **Money:** role-scaled salary, playoff bonuses, endorsements and side gigs; homes (rent/buy/renovate/sell), cars, watches, lifestyle; stocks + index fund, crypto, small businesses, savings + ownership fund; charity, trips, gifts; monthly cash flow and full net worth on the Me tab. Start backgrounds (Broke / Working class / Comfortable / Trust fund) and God Mode starting bank.
- **Economy:** yearly inflation, salary cap growth (flat years, TV-deal jumps), pay and new contracts scale with the cap; old contracts keep their dollars.
- Tools: `tools/money.js <role> <runs> <seasons>` compares money strategies.
