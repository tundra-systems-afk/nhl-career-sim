# ally-dev changelog
## Manual (G, Dec 11 2026): blank-popup / dead-end safety net
- render() and G.init() now catch exceptions: a render failure shows a recovery panel (Try again / New Game); a load failure backs up the bad save and shows the start screen.
- Always-visible Settings gear (data-a="settings", above popups) opens a sheet with New Game (two-tap confirm, backs up the current save).
- Popup overlay: overscroll-contain, pan-y touch action, extra bottom margin so the last button is reachable.
- New test: test-v244.js. Playtest/tests all green.

## Generation 27 (2026-12-12T04:29Z)
- Improve Spacing, Type Scale, and Contrast in the Life Feed: Adjust the CSS styles for the life feed, stat bars, and navigation to enhance readability and usability. Ensure that touch targets are at least 44px and that the layout is optimized for screen sizes 390x844 and 464x1024.
- playtest score 77 (was 53); candidates 2; auto-repairs 0

## Generation 28 (2026-12-12T04:54Z)
- Spell out abbreviations (Reputation, Connections): Replace all instances of abbreviations such as 'rep' and 'conn' with their full words 'Reputation' and 'Connections' in the UI. Ensure that stat chips on result popups are fully readable and consistent with this change.
- playtest score 48 (was 23); candidates 2; auto-repairs 0

## Generation 29 (2026-12-12T05:18Z)
- Enhance Event Variety: Implement a cooldown system for event repetition to ensure the event mix adheres to the 55/32/13 target. Each event type should have a cooldown period before it can occur again, preventing excessive repetition and mainta
- playtest score 58 (was 8); candidates 2; auto-repairs 0

## Generation 32 (2026-12-12T06:39Z)
- Self-made inline SVG icon set: Implement a self-made inline SVG icon set in js/icons.js. This file should contain a set of original SVG icons (home, heart, briefcase, dots, gear, trophy, money, puck, stick) and a function to return these icons as inli
- playtest score 18 (was 0); candidates 2; auto-repairs 0

## Generation 33 (2026-12-12T07:14Z)
- Original Fictional Team Marks: Implement a function in js/marks.js that generates an SVG team mark based on a teamId and size. The function should return an SVG element with a unique shape and initials of the team name, using two colors that are rando
- playtest score 68 (was 47); candidates 2; auto-repairs 0

## Generation 35 (2026-12-12T08:01Z)
- Implement Waiver Claims for AHL/ECHL Assignments: Add a feature that allows players sent down to the minors to clear waivers. If a player does not clear waivers, they remain with the NHL team. If they clear waivers, other NHL teams can make waiver claims. The feature sh
- playtest score 53 (was 23); candidates 2; auto-repairs 0

## Generation 37 (2026-12-12T08:46Z)
- Ensure Text is Fully Visible on Buttons and Labels: Adjust the CSS styles for buttons and labels to ensure that text does not get cut off. This may involve increasing the font size, adjusting the padding or width of the elements, or implementing a text-overflow solution s
- playtest score 38 (was 23); candidates 2; auto-repairs 0

## Generation 50 (2026-12-12T15:14Z)
- Ensure all buttons and options are fully visible: Adjust the layout of the screen to ensure that all buttons and options are fully visible without being cut off. This includes the 'Decide how much to put in' and 'Pass' buttons, as well as the 'Surprise me' option.
- playtest score 68 (was 68); candidates 2; auto-repairs 0

## Generation 51 (2026-12-12T15:39Z)
- Clarify 'H' statistic: Add a tooltip or brief explanation for the 'H' statistic to improve clarity for players. The tooltip should clearly define 'H' as 'Happiness' and provide a brief description of how it impacts the game.
- playtest score 53 (was 23); candidates 2; auto-repairs 0

## Generation 52 (2026-12-12T16:07Z)
- Improve visual layout for cut-off areas: Adjust the layout to ensure that all text and icons are fully visible on different screen sizes, particularly focusing on the top cut-off issue observed in screenshots.
- playtest score 0 (was 0); candidates 2; auto-repairs 0
