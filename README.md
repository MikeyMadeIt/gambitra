<div align="center">

<img src="https://gambitra.vercel.app/og.png" alt="Gambitra — pixel chess arena with a knight and chessboard" width="100%" />

# ♟️ GAMBITRA

**Think Beyond the Move.**

A local-first pixel chess arena — play, learn, practice, and analyze chess.
No account. No sign-up. Your games, stats, streaks, and library save automatically on your device.

[![Play Gambitra](https://img.shields.io/badge/▶_Play-gambitra.vercel.app-c9a227?style=for-the-badge)](https://gambitra.vercel.app)
[![Version](https://img.shields.io/badge/version-7.0.0-2f6b4f?style=for-the-badge)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/MikeyMadeIt/gambitra?style=flat-square&color=c9a227)](https://github.com/MikeyMadeIt/gambitra/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/MikeyMadeIt/gambitra?style=flat-square&color=2f6b4f)](https://github.com/MikeyMadeIt/gambitra/commits)
[![Open issues](https://img.shields.io/github/issues/MikeyMadeIt/gambitra?style=flat-square)](https://github.com/MikeyMadeIt/gambitra/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)
[![PWA](https://img.shields.io/badge/PWA-installable-5a4fcf?style=flat-square)](https://gambitra.vercel.app)
[![No account](https://img.shields.io/badge/account-not_required-success?style=flat-square)](#honest-notes)

[![React](https://img.shields.io/badge/React_19-20232a?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Stockfish](https://img.shields.io/badge/Stockfish-real_engine-2f6b4f?style=flat-square)](#honest-notes)
[![Three.js](https://img.shields.io/badge/Three.js-3D_board-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Vercel](https://img.shields.io/badge/Vercel-live-000000?style=flat-square&logo=vercel&logoColor=white)](https://gambitra.vercel.app)

[Play now](https://gambitra.vercel.app) · [Report a bug](https://github.com/MikeyMadeIt/gambitra/issues/new?template=bug_report.yml) · [Request a feature](https://github.com/MikeyMadeIt/gambitra/issues/new?template=feature_request.yml) · [Roadmap](docs/ROADMAP.md)

</div>

---

## Contents

- [Why Gambitra?](#why-gambitra)
- [What's inside](#whats-inside)
- [Honest notes](#honest-notes)
- [Tech stack](#tech-stack)
- [Run locally](#run-locally)
- [Project structure](#project-structure)
- [Docs](#docs)
- [Feedback & contributing](#feedback--contributing)
- [Credits & licenses](#credits--licenses)

## Why Gambitra?

Most chess sites want an account before you can do anything. Gambitra doesn't.
Open it and play — against the built-in engine or a friend on the same device —
then solve puzzles, study openings, take lessons, and analyze any position with
**real Stockfish**. Everything you do is counted and saved locally, and you can
export a backup anytime.

## What's inside

| Area | What you get |
|---|---|
| **Play** | Vs Computer (Casual ~500 / Club ~1100 / Master ~1900) or local 2-player. Choose color, time control (incl. increments like 3+2), 2D or true 3D board, premoves, Stockfish hint, takeback, draw/resign, move log with position navigation. |
| **Puzzles** | 20 verified tactical puzzles across 8 categories (mate, fork, pin, skewer, discovered attack, deflection, endgame…), hints with solution arrow, timer, streaks, and accuracy. |
| **Openings** | 12 openings — Italian, Sicilian, Ruy Lopez, Queen's Gambit, French, Caro-Kann, London, King's Indian, English, King's Gambit, Slav, Dutch — with main + alternative lines, ideas, traps, pros/cons, and practice-next-move quizzes. |
| **Academy** | 16 interactive lessons across 5 paths, demo boards you step through, quizzes with instant feedback, and completion tracking. |
| **Analysis** | Real **Stockfish** (self-hosted, runs in a Web Worker): eval bar, best move + principal variation, depth control, arrows, position editor, FEN/PGN import & export. Game Review tab classifies every move Best → Blunder from real centipawn loss, with a clickable eval graph. |
| **Library** | Your saved games, positions, favorite openings, and notes — plus a progress strip (games, win rate, puzzles, streak, lessons). Search, filter, sort. |
| **Settings** | Arena themes, light/dark, 2D/3D, coordinates, legal-move dots, sound/music, gameplay defaults, and data export/import/clear. |

Plus: a daily mate puzzle on the home screen, pixel-art pieces and UI, chiptune
sound effects and music (original WebAudio, no audio files), installable PWA
with offline support, and a keyboard-playable board.

## Honest notes

- **Local-only by design.** No accounts, no online matchmaking, no tracking.
  Data lives in your browser's localStorage — switching device or browser
  means exporting a backup in **Settings → Data** and importing it there.
- **Two engines, labeled.** Your Play opponent is Gambitra's built-in engine
  (negamax + alpha-beta + quiescence search + opening book). Analysis, hints,
  and Game Review use real Stockfish. If Stockfish can't load, the UI says so
  instead of inventing an evaluation.
- **No fabricated stats.** Every number shown comes from your own local
  games, puzzles, and lessons. There is no fake rating.

## Tech stack

- **React 19 + Vite** — route-level code splitting, pages load on demand
- **Tailwind CSS 4** — custom pixel design system
- **chess.js** — move validation and game state everywhere
- **Stockfish** (stockfish.js 10.0.2) — self-hosted Web Worker for analysis
- **Three.js** — lazy-loaded true 3D board and pieces
- **Motion**, **Lucide** icons, shadcn/ui-style primitives (cva + clsx + tailwind-merge)
- **Pixel fonts** — Pixelify Sans, Silkscreen, VT323, Press Start 2P, Outfit (Google Fonts, SIL OFL)
- **PWA** — manifest, maskable icons, service worker (offline shell + cached engine)
- Deployed on **Vercel**

## Run locally

```bash
git clone https://github.com/MikeyMadeIt/gambitra.git
cd gambitra
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Generate icons/OG assets, then build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Validate all content — every opening/puzzle/lesson line is legal (chess.js), checkmate puzzles really mate, engine finds mate-in-1 |
| `npm run lint` | Lint with oxlint |

## Project structure

```
src/
  App.jsx            # shell: top bar, mobile dock, routes
  components/        # Board (2D), Board3D (Three.js), Piece, PixelIcon, ui primitives
  pages/             # Home, Play, Study (puzzles/openings/academy), Analysis, Personal (library/settings)
  lib/
    data.js          # openings, puzzles, lessons (original content, test-verified)
    engine.js        # built-in Play opponent
    stockfish.js     # Stockfish worker wrapper
    store.js         # localStorage state (games, stats, library)
    sound.js         # original WebAudio chiptune SFX/music
public/
  engine/            # self-hosted Stockfish + GPL license
  manifest.webmanifest, sw.js
scripts/             # asset generation + QA audits
tests/               # content validation (npm test)
```

## Docs

- 🗺️ [Roadmap](docs/ROADMAP.md) — shipped, next, and deliberately out of scope
- 🏗️ [Architecture](docs/ARCHITECTURE.md) — principles, stack, data flow
- 📝 [Changelog](CHANGELOG.md) — version history
- 🆘 [Support](SUPPORT.md) — FAQ and where to ask
- 🔒 [Security policy](SECURITY.md) — how to report vulnerabilities privately
- 🤝 [Code of conduct](CODE_OF_CONDUCT.md)

## Feedback & contributing

Found a bug or have an idea? [Open an issue](https://github.com/MikeyMadeIt/gambitra/issues) —
templates are ready. Pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md)
and the PR template checklist. Please run `npm test` before submitting —
content changes must stay legal and verified.

If Gambitra made your chess better, a ⭐ on the repo helps other players find it.

## Credits & licenses

- **Gambitra code** — [MIT](LICENSE) © Michael Angelo Ricamata
- **Chess pieces** — pixelated from the Cburnett Staunton set by Colin M.L. Burnett
  (Wikimedia Commons), used under the BSD 3-clause license; credit retained in-app.
- **Stockfish** — stockfish.js 10.0.2, GPL-3.0, self-hosted at `public/engine/`
  with its license (`public/engine/Copying.txt`).
  Source: https://github.com/nmrugg/stockfish.js
- **Fonts** — Google Fonts under SIL OFL 1.1.
- **Pixel icons, avatars, sounds, study content** — original to Gambitra.
  Opening move orders are standard chess theory; explanations are written for Gambitra.
- Tool selection cross-checked against
  [ItzAshOffcl/awesome-webdev-resources](https://github.com/ItzAshOffcl/awesome-webdev-resources/) (MIT).

---

<div align="center">

**[▶ Play Gambitra](https://gambitra.vercel.app)** — every move has a purpose.

Built with AI assistance. Designed, directed, and play-tested by Michael.

</div>
