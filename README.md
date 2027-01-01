# Gambitra — Think Beyond the Move

Interactive chess platform for playing, learning, practicing, and analyzing chess.

**Blueprint build (2027-01-01):** all ten areas are live in the pixel-game theme — Home (hero, modes, daily puzzle, explore; learning progress + recent games only with a profile), Play lobby (Vs Computer / Online account-gated / Local 2P, color, difficulty, clock, VS plates, move log with position navigation, result modal with Analyze), Analysis Studio (real Stockfish, eval bar, best move + PV, depth, arrows, position editor, FEN/PGN import-export, save position), Opening Explorer (8 openings, main + alternative lines, ideas/traps/pros/cons, practice-next-move, save), Tactical Puzzles (14 verified puzzles across 8 categories, hints, timer, feedback), Academy (12 lessons, demo boards, quizzes, completion), Game Review (PGN import/sample, Stockfish move classification, eval graph, critical moments), Library (saved games/positions/openings/notes, search/filter/sort), Statistics (real local counts only — no fabricated rating), Settings (themes, board, sound, defaults, data export/import/clear), Privacy/Terms.

Guest play is free and **uncounted**: stats, recent games, streaks and saved data require a profile and live in localStorage on the device. Real accounts, online matchmaking and cloud sync remain Phase 7 (Supabase) — the UI says so honestly instead of faking auth.

Engines: Play opponent is the built-in Gambitra minimax engine (Casual/Club/Master). Analysis/Review use **real Stockfish** (stockfish.js 10.0.2, GPL-3.0) loaded on demand as a Web Worker from jsDelivr/unpkg; if it cannot load, the UI reports that instead of inventing an evaluation. License: https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/Copying.txt · Source: https://github.com/nmrugg/stockfish.js

Stack: React + Vite, JavaScript, Tailwind CSS 4, Three.js (lazy-loaded 3D board), pixel fonts Jacquard 12 / Press Start 2P / Silkscreen / Pixelify Sans / VT323 (Google Fonts, SIL OFL), shadcn/ui-style primitives (cva + clsx + tailwind-merge, in `src/components/ui.jsx`), Lucide React, Motion, chess.js, React Router, Zod, Recharts (installed for later phases), Vercel.

Run: `npm install && npm run dev` · Build: `npm run build`

## Credits
Chess piece artwork: Cburnett Staunton set by Colin M.L. Burnett (Wikimedia Commons, Chess_{k,q,r,b,n,p}{l,d}t45.svg), used under the BSD 3-clause license. Copyright (c) Colin M.L. Burnett. Redistribution and use in source and binary forms, with or without modification, are permitted provided the copyright notice, conditions, and disclaimer are retained; neither the author's name nor contributors' names may be used to endorse derived products without permission. This software is provided "as is" without warranty.

## Tools & resources used
Tool selection cross-checked against [ItzAshOffcl/awesome-webdev-resources](https://github.com/ItzAshOffcl/awesome-webdev-resources/) (MIT-licensed curated list). Picks actually used here: **Shadcn UI** component pattern (UI Components section), **Lucide** icons, **Google Fonts** (pixel set below), **Motion** (Framer Motion) for page/hero animation, Tailwind CSS 4. Considered and not adopted: template/UI kits from the list (UI Verse, Flowbite, Tailgrids) — Gambitra keeps its own chess-hall identity instead of a template look; chessground (Lichess board UI) — GPL-3.0, would force GPL on the app, so the board is custom (2D) + Three.js (3D); react-chessboard (MIT) was evaluated, custom board kept for full control of coordinates/themes/3D parity.

Pixel game UI (2027-01-01, full redo): 24x24 pixel Staunton pieces (`src/components/Piece.jsx`) pixelated from the Cburnett Staunton shapes above (BSD, credit retained) and recolored ivory vs blue-ebony; original 16x16 pixel avatar portraits; original WebAudio chiptune SFX/music (`src/lib/sound.js`, no audio assets). Fonts: Jacquard 12 (castle blackletter pixel), Press Start 2P, Silkscreen, Pixelify Sans, VT323 via Google Fonts, SIL OFL 1.1. Chunky colored game-menu buttons/cards and stepped borders are original CSS; reference screenshots (pixel chess RPG, font/button/card sheets) were mood/UX inspiration only — no art, fonts, or assets copied from them.

Blueprint round assets: original 12x12 pixel icons (`src/components/PixelIcon.jsx`, technique inspired by Kenney CC0 pixel UI packs — no assets copied; Kenney: https://kenney.nl/assets/pixel-ui-pack, CC0), original study content (`src/lib/data.js`; opening move orders are standard chess theory, explanations written for Gambitra, puzzle solutions verified legal with chess.js).
