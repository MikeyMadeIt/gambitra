// Gambitra built-in engine (Phase 1). Honest label: this is NOT Stockfish yet.
// Minimax + alpha-beta + piece-square tables. Stockfish.js arrives in Phase 2 (Analysis Studio).
import { Chess } from 'chess.js'
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }
const PST = {
  p: [0,0,0,0,0,0,0,0,5,10,10,-20,-20,10,10,5,5,-5,-10,0,0,-10,-5,5,0,0,0,20,20,0,0,0,5,5,10,25,25,10,5,5,10,10,20,30,30,20,10,10,50,50,50,50,50,50,50,50,0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,5,5,0,-20,-40,-30,5,10,15,15,10,5,-30,-30,0,15,20,20,15,0,-30,-30,5,15,20,20,15,5,-30,-30,0,10,15,15,10,0,-30,-40,-20,0,0,0,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20,-10,5,0,0,0,0,5,-10,-10,10,10,10,10,10,10,-10,-10,0,10,10,10,10,0,-10,-10,5,5,10,10,5,5,-10,-10,0,5,10,10,5,0,-10,-10,0,0,0,0,0,0,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,5,10,10,5,0,0,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,5,10,10,10,10,10,10,5,0,0,5,10,10,5,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,5,0,0,5,0,-10,-10,5,5,5,5,5,5,-10,0,0,5,5,5,5,0,-5,-5,0,5,5,5,5,0,-5,-10,0,5,5,5,5,0,-10,-10,0,0,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  k: [20,30,10,0,0,10,30,20,20,20,0,0,0,0,20,20,-10,-20,-20,-20,-20,-20,-20,-10,-20,-30,-30,-40,-40,-30,-30,-20,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30],
}
export function evaluate(game) {
  let s = 0
  const board = game.board()
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const pc = board[r][f]; if (!pc) continue
    const idx = pc.color === 'w' ? r * 8 + f : (7 - r) * 8 + f
    let v = VAL[pc.type] + (PST[pc.type]?.[idx] || 0)
    if ((pc.type === 'n' || pc.type === 'b') && r !== (pc.color === 'w' ? 7 : 0)) v += 18 // development
    if ((pc.type === 'q') && game.moveNumber() < 7 && r !== (pc.color === 'w' ? 7 : 0)) v -= 12 // early queen
    s += pc.color === 'w' ? v : -v
  }
  return s
}
// Fast search on chess.js internal move generation (avoids SAN strings per node).
function search(game, depth, alpha, beta) {
  if (depth === 0) return evaluate(game)
  let moves = game._moves().sort((a, b) => (b.captured ? VAL[b.captured] : 0) - (a.captured ? VAL[a.captured] : 0))
  if (!moves.length) return game.inCheck() ? (game.turn() === 'w' ? -99999 - depth : 99999 + depth) : 0
  if (depth >= 2 && moves.length > 16) moves = moves.slice(0, 16)
  if (game.turn() === 'w') {
    let best = -Infinity
    for (const m of moves) { game._makeMove(m); best = Math.max(best, search(game, depth - 1, alpha, beta)); game._undoMove(); alpha = Math.max(alpha, best); if (beta <= alpha) break }
    return best
  }
  let best = Infinity
  for (const m of moves) { game._makeMove(m); best = Math.min(best, search(game, depth - 1, alpha, beta)); game._undoMove(); beta = Math.min(beta, best); if (beta <= alpha) break }
  return best
}
const sqName = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 4))
export const LEVELS = {
  casual: { label: 'Casual', depth: 1, blunder: 0.45, note: 'Learns with you. Makes human mistakes.' },
  club: { label: 'Club', depth: 2, blunder: 0.12, note: 'A fair fight for improving players.' },
  master: { label: 'Master', depth: 3, blunder: 0, note: 'Built-in engine at full Phase 1 strength.' },
}
export function bestMove(fen, level = 'club') {
  const cfg = LEVELS[level] || LEVELS.club
  const game = new Chess(fen)
  const moves = game._moves()
  if (!moves.length) return null
  const toPublic = (m) => ({ from: sqName(m.from), to: sqName(m.to), promotion: m.promotion || undefined, piece: m.piece, captured: m.captured, color: m.color })
  if (Math.random() < cfg.blunder) return toPublic(moves[Math.floor(Math.random() * moves.length)])
  let pool = moves
  if (cfg.depth >= 3 && moves.length > 12) {
    pool = moves.map((m) => { game._makeMove(m); const s = evaluate(game); game._undoMove(); return { m, s } })
      .sort((a, b) => game.turn() === 'w' ? b.s - a.s : a.s - b.s).slice(0, 12).map(x => x.m)
  }
  const scored = pool.map((m) => { game._makeMove(m); const s = search(game, cfg.depth - 1, -Infinity, Infinity); game._undoMove(); return { m, s: s + Math.random() * 12 } })
  scored.sort((a, b) => game.turn() === 'w' ? b.s - a.s : a.s - b.s)
  return toPublic(scored[0].m)
}
export const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
export const PIECE_NAME = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' }
