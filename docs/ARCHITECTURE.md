# Gambitra Architecture

A short map for contributors. Gambitra is a static React app — no backend,
no accounts, no tracking. Everything runs in the browser.

## Principles

1. **Local-first.** State lives in `localStorage`; export/import JSON is the
   only sync. Nothing leaves the device.
2. **Real chess.** chess.js validates every move; Stockfish produces every
   evaluation. The UI never invents numbers.
3. **Mobile-first.** 360–390px is the design target; desktop enhances.
   No horizontal overflow, no clipped button text, ≥44px touch targets.
4. **Every button works.** No placeholder pages or dead controls.

## Stack

| Layer | Choice |
|---|---|
| UI | React 19 + Vite, route-level code splitting |
| Styling | Tailwind CSS 4 + custom pixel design system |
| Chess rules | chess.js |
| Analysis engine | Stockfish (stockfish.js 10.0.2, GPL-3.0), self-hosted Web Worker |
| Play opponent | Built-in negamax engine (alpha-beta, quiescence, opening book) |
| 3D board | Three.js, lazy-loaded only when 3D is chosen |
| Motion/icons | Motion, Lucide, shadcn/ui-style primitives (cva + clsx + tailwind-merge) |
| Offline | PWA manifest + service worker (offline shell, cached engine) |
| Hosting | Vercel (static + headers) |

## Layout

```
src/
  App.jsx            # shell: top bar, mobile dock, routes, theme
  components/        # Board (2D), Board3D (Three.js), Piece (pixel Staunton),
                     # PixelIcon, ui primitives
  pages/             # Home, Play, Study (puzzles/openings/academy),
                     # Analysis (+ Game Review tab), Personal (library/settings)
  lib/
    data.js          # openings, puzzles, lessons — original, test-verified
    engine.js        # built-in Play opponent
    stockfish.js     # Stockfish worker wrapper (UCI over postMessage)
    store.js         # localStorage state: games, stats, library, prefs
    sound.js         # original WebAudio chiptune SFX/music
public/
  engine/            # self-hosted Stockfish + GPL license text
  manifest.webmanifest, sw.js
scripts/             # build-time asset generation (icons/OG) + QA audits
tests/               # content validation, run with npm test
docs/                # roadmap + this file
```

## Data flow

- **Game state** is a chess.js instance; the board renders from FEN and
  emits moves back through chess.js validation (drag, tap, keyboard, premove).
- **Persistence** goes through `store.js` — versioned keys, safe fallback on
  corrupted storage, export/import with validation.
- **Analysis** posts UCI commands to the Stockfish worker and renders eval,
  best move, and PV; Game Review runs it per position and classifies moves
  by real centipawn loss.
- **Content** (`data.js`) is static and verified: `npm test` replays every
  opening/puzzle/lesson line with chess.js and checks that mate puzzles
  really mate.

## Build & QA

```bash
npm install
npm run dev      # dev server
npm test         # 374 content/engine checks
npm run lint     # oxlint
npm run build    # generates icons/OG, then Vite production build
```

Icons and the OG card are generated at build time by
`scripts/gen-assets.mjs` (pure Node), so the repo stays text-only and the
deployed assets always match the current design.

## Licenses

Gambitra code is MIT. Stockfish is GPL-3.0 (kept in `public/engine/` with its
license), pixel pieces derive from the Cburnett Staunton set (BSD), fonts are
SIL OFL. See README credits for details.
