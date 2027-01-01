# Gambitra — Think Beyond the Move

Interactive chess platform for playing, learning, practicing, and analyzing chess.

**Phase 1 (this build):** Home (open hero, daily mate-in-one puzzle; guest play uncounted — stats/saved games/analysis require an account, Phase 7) + Play (vs built-in Gambitra Engine at Casual/Club/Master, local 2-player, choose color, clock, captured pieces, move history, undo/restart/resign/draw offer, promotion picker, legal-move highlights, drag or click-click custom board with 2D and true-3D (Three.js, original lathe-turned pieces, orbit + tap-to-move) views, 6 hall themes, light/dark, loading screen).

Honest note: the Phase 1 opponent is a built-in minimax engine, **not Stockfish yet**. Stockfish.js arrives with Analysis Studio in Phase 2.

Roadmap: Phase 2 Analysis Studio + Stockfish · Phase 3 Opening Explorer · Phase 4 Tactical Puzzles · Phase 5 Academy · Phase 6 Game Review / Library / Statistics / Settings · Phase 7 Supabase auth + cloud sync.

Stack: React + Vite, JavaScript, Tailwind CSS 4, Three.js (lazy-loaded 3D board), Outfit (bold geometric, via Google Fonts), shadcn/ui-style primitives (cva + clsx + tailwind-merge, in `src/components/ui.jsx`), Lucide React, Motion, chess.js, React Router, Zod, Recharts (installed for later phases), Vercel.

Run: `npm install && npm run dev` · Build: `npm run build`

## Credits
Chess piece artwork: Cburnett Staunton set by Colin M.L. Burnett (Wikimedia Commons, Chess_{k,q,r,b,n,p}{l,d}t45.svg), used under the BSD 3-clause license. Copyright (c) Colin M.L. Burnett. Redistribution and use in source and binary forms, with or without modification, are permitted provided the copyright notice, conditions, and disclaimer are retained; neither the author's name nor contributors' names may be used to endorse derived products without permission. This software is provided "as is" without warranty.

## Tools & resources used
Tool selection cross-checked against [ItzAshOffcl/awesome-webdev-resources](https://github.com/ItzAshOffcl/awesome-webdev-resources/) (MIT-licensed curated list). Picks actually used here: **Shadcn UI** component pattern (UI Components section), **Lucide** icons, **Google Fonts** (Outfit + IBM Plex Mono), **Motion** (Framer Motion) for page/hero animation, Tailwind CSS 4. Considered and not adopted: template/UI kits from the list (UI Verse, Flowbite, Tailgrids) — Gambitra keeps its own chess-hall identity instead of a template look; chessground (Lichess board UI) — GPL-3.0, would force GPL on the app, so the board is custom (2D) + Three.js (3D); react-chessboard (MIT) was evaluated, custom board kept for full control of coordinates/themes/3D parity.

Pixel game UI (2027-01-01): original code-drawn pixel chess pieces and avatar portraits (`src/components/Piece.jsx`, bitmap maps drawn for Gambitra — no copied sprite art; reference screenshots were mood/UX inspiration only), original WebAudio chiptune SFX/music (`src/lib/sound.js`, no audio assets). Fonts: Press Start 2P, Pixelify Sans, VT323 via Google Fonts, SIL OFL 1.1 (same licensed pixel-font set researched for zibit). Pixel UI technique (stepped borders, hard shadows) follows Kenney Pixel UI Pack (CC0) / NES.css (MIT) references only — no assets or code copied.
