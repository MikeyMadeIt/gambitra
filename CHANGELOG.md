# Changelog

All notable changes to Gambitra. Versions match `package.json`; the live app
at https://gambitra.vercel.app always runs the latest.

## 7.0.0 — Lean arena

- Removed unnecessary pages: About deleted, Game Review became a tab inside
  Analysis, Statistics merged into Library as a progress strip.
  Old `/review` and `/statistics` URLs redirect.
- Home simplified to hero + daily puzzle + three doors (Play / Learn / Analyze).
- Deeper arena background, brass-edged panels, checker-corner door tiles.

## 6.1.0 — Button safety

- Audited every button/link on all routes at 320–1280px; zero clipped text.
- Long labels shortened; buttons wrap instead of clipping.
- Fixed an Openings page crash.

## 6.0.0 — Tournament Table

- Ink-green + bone + brass identity; classic cream/green board.
- Slim player bars, thumb-reach action row, dock auto-hides during games.
- Clean move-log table replacing colored slabs; rebuilt lobby with sticky
  Start Game.

## 5.0.0 — Gameplay

- Premoves, Stockfish hint arrow, increment time controls (3+2, 5+3, 10+5).
- Stronger built-in engine: negamax + quiescence + opening book
  (Casual ~500 / Club ~1100 / Master ~1900).
- Sliding piece animation, takeback, Analyze shortcut, live eval strip.

## 4.0.0 — Violet Arena

- Dramatic visual identity round: arena background, animated loading screen,
  floating top bar and bottom dock.

## 3.0.0 — One Board

- Sidebar deleted; home rebuilt around the playable daily puzzle board.

## 2.0.0 — Local-only

- Accounts, login/sign-up, and online mode removed entirely.
- Stats, streaks, recent games, and library count automatically on-device.

## 1.3.0 — Product grade

- Outfit body type + pixel display type, clean panels, About/trust pages,
  proof strip.

## 1.2.0 — Clean arena

- Charcoal + chess-green palette, readable pixel text, high-contrast pieces,
  coordinates inside corner squares.

## 1.1.0 — Level-up

- Self-hosted Stockfish (verified end-to-end), installable PWA, OG card,
  route code-splitting, 12 openings / 20 puzzles / 16 lessons,
  371-check content test suite, capture/check/win game juice.

## 1.0.0 — Blueprint build

- All 10 areas: Home, Play, Analysis (Stockfish), Openings, Puzzles,
  Academy, Game Review, Library, Statistics, Settings.
- Pixel-game theme: original pixel pieces/icons, chiptune SFX/music.
