# Contributing to Gambitra

Thanks for helping make the arena better. ♟️

## Before you start

- For bugs and ideas, open an issue first using the templates — it helps
  avoid duplicate work.
- Gambitra is **local-first**: no accounts, no tracking, no server data.
  Features that need a backend or sign-up are out of scope for now.

## Development

```bash
npm install
npm run dev      # dev server
npm test         # content validation (must pass)
npm run lint     # oxlint
npm run build    # production build
```

## Ground rules

1. **Real chess only.** Moves go through chess.js; analysis numbers come
   from Stockfish. Never fabricate evaluations, ratings, or statistics.
2. **Content must verify.** New openings/puzzles/lessons go in
   `src/lib/data.js` and must pass `npm test` (legal lines, real mates).
3. **Mobile-first.** Check 360px and 390px widths; no horizontal overflow,
   no clipped button text, touch targets ≥ 44px.
4. **Keep the identity.** Pixel pieces/type, ink-green + bone + brass.
   New assets must be original or clearly licensed (note the license in
   your PR and in the README credits).
5. **Every button works.** No dead controls or placeholder pages.

## Pull requests

- Keep PRs focused — one fix or feature per PR.
- Describe what changed and how you tested it (screenshots for UI changes).
- Make sure `npm test` and `npm run build` pass.
