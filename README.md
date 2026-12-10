# Franchise Ladder

A BitLife-style, text-first hockey front-office career sim (fictional league, teams and players). Climb from video coach / junior scout — or start as the owner's kid — through assistant GM, GM and president. Suzerain-style choice cards move five meters (Owner, Locker Room, Fans, Media, Family); a Drug-Wars buy-low/sell-high player market with a salary cap and an under-the-table route; 32 simulated teams with rival GMs who remember how you treated them.

Play: https://tundra-systems-afk.github.io/nhl-career-sim/

**v2:** sandbox weekly actions (no action-point cap; repeats pay less, big moves have cooldowns; advance or skip ahead when you choose), real 23-man rosters + AHL/ECHL pipeline, lines & chemistry, waivers/LTIR/arbitration/offer sheets, contract haggling, scouting network + live draft, morale & promises, board objectives, a real owner path (cap table, 51% control, loans), ticket/concession/budget business side, BitLife-style dating, team crests and colours, season recaps, Android back-gesture and swipe support.

No build step: open `index.html` or serve the folder statically. See `DESIGN.md` for extension points. Tests: `npm i && python3 -m http.server 8765 & node test.js gm 35 412 915 1 && node test-flows.js && node tools/sim.js gm 40 3` (needs Chrome).
