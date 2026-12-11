# BitLife teardown (for Franchise Ladder)

Status: v1.1 (played to about age 26, not 30; the web build renders about 20 to 45 s per action under software GL). DRAFT v1, written early so a parallel build can start. Sections marked [HANDS-ON] come from playing a real BitLife Unity WebGL build on 2026-12-11. Sections marked [PUBLIC, not hands-on] come from the wiki and store listings.

Goal from Quinn: Franchise Ladder should feel "for real close" to BitLife in layout and flow, but not be a literal copy. Mirror the structure, rhythm and proportions. Use our own words, art, icons, colors (close in feel, not identical hexes), names and fonts.

## 0. Route used
- Official web build: none exists (the publisher links only to the App Store and Google Play).
- Played instead: a Unity 2019.4 WebGL port of BitLife hosted at play.bitlifefree.online (unofficial host, same game UI and content as the mobile app at about the 2019-2020 version). Driven in headless Chrome (software GL), canvas fixed at 360 x 810 (4:9 portrait). One life, "Kiana O'Connor", born age 0, played toward age 30.
- Caveat: this is an older build. Newer app features (Bitizen, royalty, redesigned Activities icons, ads, store) are only [PUBLIC] or absent. The top-right "BITIZEN" badge is visible in this build.
- Screenshots: /workspace/nhl-sim/shots/bitlife/ (gitignored via `shots/`).

## 1. Screen anatomy, main life screen [HANDS-ON]
Canvas is portrait 360 wide x 810 tall (aspect 4:9). All y values below are px from the top in that 360x810 canvas. Reference for proportions: divide by 810.

| Band | y range | Height | What it is |
|---|---|---|---|
| App bar | 0 to 41 | 41 (5%) | Saturated red-orange bar (~#E43314). Left: round hamburger icon (circle outline, 3 lines) at x~27. Center: game logo (fetus icon + yellow bold wordmark). Right: small yellow badge ("BITIZEN") at x~332. |
| Character header | 41 to 82 | 41 (5%) | Pale blue-grey strip (~#E6EBF0). Left: avatar face (~28 px) with tiny country flag at its corner. Next to it: character name in bold underlined link blue (tappable, opens profile) plus a small blue "i" square; under it the life stage or job title with a tiny icon ("Infant", "Student", "Unemployed"). Right-aligned: bank balance in large bold blue ("$0"), caption "Bank Balance" under it. |
| Feed | 82 to 627 | 545 (67%) | White. Scrolling text log, newest at the bottom, auto-scrolls to the end. No cards, no borders. |
| Nav bar | 627 to 699 | 72 (9%) | Dark steel blue (~#345E80). Five equal slots 72 px wide, icon circle ~28 px above a tiny 9 px white label. The center slot is empty and holds the Age button. |
| Age button | circle centre (180, 655), radius ~44 | ~88 | Green (~#289B39) disc with a thick white ring and a drop shadow, white "+" over bold "Age". It pokes about 14 px above the nav bar (rises to y~611) and overlaps the stat area by ~16 px. |
| Stat bars | 699 to 810 | 111 (14%) | White. Four rows at y~737, 759, 780, 801 (21 px pitch). Label (right-aligned text, 11 px) + emoji at left x 15 to 105. Bar track x 108 to 330, light grey (#E7EBEF). Fill left-aligned with the percent inside the fill, right-aligned, white bold. |

Side menu buttons (left of Age, then right of Age):
1. Slot 1 (x 0 to 72), context button: Infant (orange circle, baby) / School (orange, mortarboard) / Occupation (grey-blue, briefcase) as life stage changes. This is the "what I do all day" menu.
2. Slot 2 (x 72 to 144), Assets (teal circle, house).
3. Slot 3 (center), hidden behind the Age button.
4. Slot 4 (x 216 to 288), Relationships (teal circle, heart).
5. Slot 5 (x 288 to 360), Activities (teal circle, three dots).
So: 2 buttons on the left, 2 on the right, Age in the middle. The left context button is the only one whose icon and label change with life stage, and it is colored orange when it has something to do.

Stat bar rules [HANDS-ON]
- Order, top to bottom: Happiness (smiley), Health (heart), Smarts (brain), Looks (face with a sparkle).
- Color by value: green fill when healthy (~#269B39); orange (~#E9782E) when low (around 15%); dark red (~#9B2D20) when very low (under about 10%); a small red warning triangle appears left of the label when very low.
- Percent is printed inside the bar when the bar is wide enough, otherwise just outside it, always in the same grey/white small type.
- Bars sit below the buttons, not above the feed. The player always sees all four while reading the feed.

## 2. Feed (the life log) [HANDS-ON]
- Format: a bold blue year header "Age: 4 years" followed by plain grey-black body text lines. One paragraph per event. Blank line between events in the same year. Birthday / empty years still print the header (for example "Age: 8 years" with nothing under it).
- Age 0 header is "Age: 0 years" and begins with a summary paragraph: where born, birthday and zodiac, name, parents (with age and job), siblings.
- Tone: first person, short, dry, with absurd "news" lines (world headlines) as a recurring joke on most years.
- Your own actions are logged in the feed as sentences ("I began studying harder for elementary school.", "I reported her to my teacher.").
- Width: 14 px side padding, about 12 px font, ~18 px line height, ~21 px between year blocks.
- The feed is the main reading surface; nothing else competes with it.

## 3. Taps per year [HANDS-ON]
- Baseline year: 1 tap (Age).
- A year with a popup decision: Age tap + 1 choice tap + 1 "tap anywhere to continue" on the result = 3 taps.
- A year with an info popup only (illness, graduation): Age + 1 dismiss (x) = 2 taps.
- Voluntary action from a menu (Study harder, Apply for job): context button + (list row) + action button = 2 to 4 taps.
- Rough average in childhood ages 0 to 18: about 1.4 taps per year; adulthood with jobs and relationships: about 2 to 3.
- Hard rule that keeps it snappy: the Age button never moves and is always reachable with a thumb.

## 4. Pop-up structure [HANDS-ON]
Three kinds. All appear centered over a dimmed screen (the app bar and everything else darkens to about 20% brightness) and never cover the Age button fully (the button shows through the dim).

A. Decision card (red frame)
- Thick glossy red rounded frame, ~280 px wide, ~16 px radius. A tilted category ribbon sticks out of the top-right corner in white bold type ("Childhood", "School", "Love", "Brother", "Driver", "License", "Ailment", "Job", "Education"). The ribbon is the category label.
- Inside: white rounded card. Row 1: emoji + bold dark-red title ("Bully", "First Kiss", "Driving License"). Row 2: 1 to 3 lines of centered small body text. Optional: a stat bar relevant to the choice (Looks) or an image (road sign) or a dropdown (major).
- Buttons: stacked full-width pill buttons, glossy sky-blue gradient (~#119CE0) with white bold 13 px text, ~38 px tall, 8 px gap. They overlap the bottom edge of the white card (half in the card, half on the red frame). 2 to 4 buttons. No cancel unless it's a real option.
- Order of options is not sorted by risk. Option text is a short verb phrase ("Report her to my teacher").

B. Result card (blue frame)
- Same shape but blue frame, no ribbon. Bold blue title (a one-line outcome name such as "The mole"), body line, and a grey footer "tap anywhere to continue". No buttons; tap anywhere closes.

C. Info card (red frame, X)
- Red frame with a small white round "x" button at the top-left corner, ribbon top-right, emoji + title, one body line. No buttons; dismiss with the x. Used for illness ("Flu"), graduation, milestones.

Stacking: popups queue one after another within a single Age tap. Each must be dismissed before the next Age tap works.

## 5. Full-screen menus [HANDS-ON]
Opening Activities, Relationships, Assets or Occupation does NOT open a sheet. It replaces the screen:
- The app bar is replaced by a steel-blue title bar (~#345E80, 41 px) with a round X at the left (x~27) and the screen title centered in a condensed white display font ("ACTIVITIES", "RELATIONSHIPS", "OCCUPATION", "JOBS"). In deeper levels the X becomes a back chevron "<".
- The character header strip stays on top (name, balance), so money is always visible.
- Body is a vertical list on a pale blue-grey background, rows 63 px tall with a thin dark navy divider.

Activities (depth 1 list) rows, alphabetical, each: left icon 28 px, bold blue title, grey subtitle, right chevron if it opens a sub-list. Items seen (at age 4, locked ones are greyed out): Adoption, Casino, Crime (>), Doctor (>), Horse Races, Lawsuit, License, Emigrate, Fertility (>), Lottery, Love (>), Mind & Body (>), and more below the fold (scrolling list; about 20 items in total in adulthood, other tabs show Pets/Salon/Vacation etc. per public sources).
- Locked rows: icon and text drawn in 40% grey, no chevron, tapping does nothing (some show a small toast). They unlock by age or state. This communicates the roadmap of the whole game.
- Depth: main screen -> Activities (1 tap) -> category (2) -> action row (3) -> result popup (4) -> continue (5). Maximum depth is 3 screens plus a popup.

Relationships: grouped sections with grey band headers ("Parents", "Siblings", later "Friends", "Partners", "Children"). Each row: face avatar, bold name, relation in parentheses, label "Relationship" and a short green/red bar showing closeness. Tap a row for that person's page with action buttons.

Occupation: top-level list of Education / Jobs / Military (adult). Jobs list rows: emoji, bold title, employer in parentheses, salary underneath in small grey. Tap row -> red info card with Title, Career, Employer, Salary, Work Experience, Education and one "Apply for this position" pill. Depth: nav -> Occupation (1) -> Jobs (2) -> row card (3) -> apply (4).

Assets (public sources): Houses, Cars, Possessions as stacked lists with values.

## 6. Colors and sizes in general terms [HANDS-ON]
- Palette: four colors plus white. Hot red-orange chrome at the very top, steel blue nav and headers, one friendly green for "go" and healthy values, sky blue for buttons, and orange/red only for warning or low.
- Surfaces are flat white or pale grey-blue. Elevation comes from thin dividers and soft drop shadows only on the Age button and popups.
- Type: one geometric rounded sans (looks like Muli/Mulish) for body and names; one chunky condensed display face for screen titles; ribbon text in a heavy rounded display face. Body is small (about 12 px on a 360 wide screen), headers about 15 to 16, balance about 18.
- Icons: filled emoji style for status and stats; flat circles in teal for nav. Round shapes everywhere (circles, pills, rounded rects).
- Corner radii: buttons are full pills; popup cards ~14 px; frames ~18 px.

## 7. Rhythm [HANDS-ON]
1. Press Age. 2. Something happens (text appears or a popup interrupts). 3. Optionally open one menu to do something deliberate. 4. Back to Age.
The game is a loop of low-effort passive turns punctuated by decision spikes. Menus are for planned goals; popups are for forced story moments.

## 8. Franchise Ladder layout rules (to mirror, with our own text and art)
RULES BELOW ARE DRAFT; refined in a later pass. See section 9 for the mapping table.
1. Portrait, 4:9 safe area. Bands in this order and proportion: App bar 5%, Identity strip 5%, Feed 67%, Nav bar 9%, Stat bars 14%.
2. App bar: left menu button, center wordmark "Franchise Ladder", right a season/week badge (our own, not a Bitizen clone).
3. Identity strip: avatar left (our own icon style), name underlined and tappable (opens profile), role/title line beneath ("Prospect", "Winger, Notes"), balance right-aligned with caption "Bank Balance" replaced by "Cash".
4. Feed: white, scrolling log, newest at the bottom, bold blue "Year header" per period (our version: "Season 3 / Week 12"). One paragraph per event. First person.
5. Nav bar: five slots, center slot is the primary "advance" button. Left two: Career (context, changes with stage) and Assets. Right two: Relationships and Activities. Advance button is green with white ring, rises ~14 px above the bar, label "Play Week" or "Advance" (not "Age").
6. Stat bars below the nav: four rows (Morale, Health, Fitness/Condition, Reputation or Skill), same 21 px pitch, green/orange/red thresholds at 50%/20%.
7. Decision popup: red frame with tilted ribbon category label top-right, white card, emoji + title, short body, 2 to 4 stacked pill buttons overlapping the card bottom. Result popup: blue frame, "tap anywhere to continue".
8. Info popup: red frame with x at top-left, no buttons.
9. Menus are full-screen takeovers with steel-blue title bar and X/back at left; identity strip stays visible; rows 63 px with icon, bold title, grey subtitle, chevron; locked rows greyed.
10. Depth cap: 3 screens then a popup. Taps per period: 1 for a quiet period, 3 for a decision, never more than 4 for a deliberate action.


## 9. Additions from later play [HANDS-ON]
- Bank balance turns green when positive (first paycheck: $9,666, later $18,757). It is plain dark blue at $0.
- Left nav button: Infant, School and Job are orange (active); Occupation (unemployed adult) is teal. Orange means "this stage has something to do".
- Decision cards can have 4 options (Citizen / Drugs: ignore, sell, turn in, consume). Buttons then crowd the card bottom and overlap the Age button area; the dimmed Age button is still visible but inert.
- A pending popup blocks the Age button entirely. Info cards (red, x at top-left) must be dismissed at the x; result cards dismiss on any tap.
- Job flow: nav (Occupation) -> Jobs list (sorted by salary, high to low, scrolls) -> job card (title, career, employer, salary, education, work experience) -> "Apply for this position" -> blue "Welcome aboard" result card. 4 taps plus list scrolling. The left nav button then becomes "Job".
- University prompt at 18 is a red card with a dropdown (major) plus two buttons ("Apply" / "College is not for me").
- Screens needing a requirement show it as a labeled stat bar inside the card (Looks on First Kiss).

## 10. Takeaways (prose drafted with local qwen2.5:7b, edited)
1. One fixed, oversized advance button; most periods cost one tap.
2. Cost scales with importance: quiet period 1 tap, decision 3 taps, deliberate action 3 to 4.
3. Three popup frames (red choice with ribbon, blue result, red info with x) teach the player what a card is before reading it.
4. Menus are full-screen, at most 3 levels, with the identity and money strip always visible; locked rows are greyed to show the roadmap.
5. Four stat bars always on screen below the nav; the context nav button changes by stage and glows orange when it has work.

## 11. Not done / still to refine
- Played ages 0 to about 26 only; ages 27 to 30 not reached. Not captured: Relationship detail page, Assets contents, Activities sub-lists (Doctor, Love), Mind & Body. Use public wiki for those; treat as [PUBLIC, not hands-on].
- Pixel values are from 360x810 canvas screenshots; hex colors approximate.
