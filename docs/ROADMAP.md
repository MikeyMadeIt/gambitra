# Gambitra Roadmap

Gambitra is a local-first pixel chess arena. This roadmap is honest about what
exists, what's next, and what's deliberately out of scope.

## ✅ Shipped

- **Play** — vs built-in engine (Casual ~500 / Club ~1100 / Master ~1900) or
  local 2-player; color, time controls with increments, 2D + true 3D board,
  premoves, Stockfish hint, takeback, draw/resign, move log navigation.
- **Puzzles** — 20 verified tactical puzzles, 8 categories, hints with
  solution arrow, timer, streaks, accuracy; daily mate on the home screen.
- **Openings** — 12 openings with main/alternative lines, ideas, traps,
  pros/cons, practice-next-move quizzes.
- **Academy** — 16 interactive lessons across 5 paths with demo boards and
  quizzes.
- **Analysis** — real Stockfish (self-hosted worker): eval bar, best move +
  PV, depth control, arrows, position editor, FEN/PGN import/export.
  Game Review tab classifies moves Best → Blunder from real centipawn loss
  with a clickable eval graph.
- **Library** — saved games/positions/openings/notes + progress strip.
- **Settings** — arena themes, light/dark, board/sound/animation options,
  data export/import/clear.
- **PWA** — installable, offline shell + cached engine, keyboard-playable
  board, original chiptune SFX/music.

## 🔜 Next (no dates — quality over deadlines)

- More puzzles and lessons, still hand-verified by `npm test`
  (legal lines, real mates — no unverified content).
- Deeper opening trees for the existing 12 openings.
- Stronger/faster built-in engine tuning with test positions.
- Accessibility pass: screen-reader move announcements, focus order audit.
- Performance budget checks in CI (bundle size, route chunks).

## 🧭 Deliberately out of scope (for now)

- **Accounts / sign-up** — removed by design; local-first is the product.
- **Online matchmaking and ratings** — would need servers, moderation, and
  anti-cheat. Not fake it with placeholder UI.
- **Fabricated stats** — every number comes from your own local play or
  real Stockfish. No invented ELO.

## How to influence the roadmap

Open a [feature request](https://github.com/MikeyMadeIt/gambitra/issues/new?template=feature_request.yml).
Ideas that keep Gambitra local-first, mobile-first, and honest get priority.
