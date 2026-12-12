# ally-dev changelog
## Manual (G, Dec 11 2026): blank-popup / dead-end safety net
- render() and G.init() now catch exceptions: a render failure shows a recovery panel (Try again / New Game); a load failure backs up the bad save and shows the start screen.
- Always-visible Settings gear (data-a="settings", above popups) opens a sheet with New Game (two-tap confirm, backs up the current save).
- Popup overlay: overscroll-contain, pan-y touch action, extra bottom margin so the last button is reachable.
- New test: test-v244.js. Playtest/tests all green.
