# Gambitra — Think Beyond the Move

Interactive chess platform for playing, learning, practicing, and analyzing chess.

**Phase 1 (this build):** Home dashboard (daily mate-in-one puzzle, local stats, recent games) + Play (vs built-in Gambitra Engine at Casual/Club/Master, local 2-player, choose color, clock, captured pieces, move history, undo/restart/resign/draw offer, promotion picker, legal-move highlights, drag or click-click custom board with 2D and true-3D (Three.js, original lathe-turned pieces, orbit + tap-to-move) views, 6 hall themes, light/dark, loading screen).

Honest note: the Phase 1 opponent is a built-in minimax engine, **not Stockfish yet**. Stockfish.js arrives with Analysis Studio in Phase 2.

Roadmap: Phase 2 Analysis Studio + Stockfish · Phase 3 Opening Explorer · Phase 4 Tactical Puzzles · Phase 5 Academy · Phase 6 Game Review / Library / Statistics / Settings · Phase 7 Supabase auth + cloud sync.

Stack: React + Vite, JavaScript, Tailwind CSS 4, Three.js (lazy-loaded 3D board), Plus Jakarta Sans, shadcn/ui conventions, Lucide React, Motion, chess.js, React Router, Zod, Recharts (installed for later phases), Vercel.

Run: `npm install && npm run dev` · Build: `npm run build`

## Credits
Chess piece artwork: Cburnett Staunton set by Colin M.L. Burnett (Wikimedia Commons, Chess_{k,q,r,b,n,p}{l,d}t45.svg), used under the BSD 3-clause license. Copyright (c) Colin M.L. Burnett. Redistribution and use in source and binary forms, with or without modification, are permitted provided the copyright notice, conditions, and disclaimer are retained; neither the author's name nor contributors' names may be used to endorse derived products without permission. This software is provided "as is" without warranty.
