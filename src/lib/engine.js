// Gambitra built-in engine. Honest label: NOT Stockfish (that lives in
// Analysis Studio). Negamax + alpha-beta + quiescence + MVV-LVA ordering +
// small opening book + iterative deepening under a time budget, so Master
// searches deeper without freezing a phone.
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

const KING_END=[-50,-30,-30,-30,-30,-30,-30,-50,-30,-30,0,0,0,0,-30,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-20,-10,0,0,-10,-20,-30,-50,-40,-30,-20,-20,-30,-40,-50]
export function evaluate(game) {
  let s = 0, bishops = { w: 0, b: 0 }, pawns = { w: [], b: [] }, material = 0
  const board = game.board()
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const pc = board[r][f]; if (!pc) continue
    if (pc.type !== 'k' && pc.type !== 'p') material += VAL[pc.type]
    if (pc.type === 'b') bishops[pc.color]++
    if (pc.type === 'p') pawns[pc.color].push([r, f])
  }
  const endgame = material < 2600
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const pc = board[r][f]; if (!pc) continue
    const idx = pc.color === 'w' ? r * 8 + f : (7 - r) * 8 + f
    let v = VAL[pc.type] + (pc.type === 'k' && endgame ? KING_END[idx] : (PST[pc.type]?.[idx] || 0))
    if ((pc.type === 'n' || pc.type === 'b') && r !== (pc.color === 'w' ? 7 : 0)) v += 18
    if (pc.type === 'q' && game.moveNumber() < 7 && r !== (pc.color === 'w' ? 7 : 0)) v -= 12
    if (pc.type === 'r') { // rook on a file with no own pawn
      if (!pawns[pc.color].some(([, pf]) => pf === f)) v += pawns[pc.color === 'w' ? 'b' : 'w'].some(([, pf]) => pf === f) ? 12 : 22
      if (r === (pc.color === 'w' ? 1 : 6)) v += 18 // 7th rank
    }
    if (pc.type === 'p') { // passed pawn bonus grows as it advances
      const dir = pc.color === 'w' ? -1 : 1
      const blocked = pawns[pc.color === 'w' ? 'b' : 'w'].some(([pr, pf]) => Math.abs(pf - f) <= 1 && (dir < 0 ? pr < r : pr > r))
      if (!blocked) v += [0, 0, 10, 18, 30, 55, 95, 0][pc.color === 'w' ? 7 - r : r] || 0
      if (pawns[pc.color].some(([pr, pf]) => pf === f && pr !== r)) v -= 12 // doubled
    }
    s += pc.color === 'w' ? v : -v
  }
  if (bishops.w >= 2) s += 32
  if (bishops.b >= 2) s -= 32
  return s
}
const MATE = 99999
let nodes = 0, deadline = 0, aborted = false
const orderScore = (m) => (m.captured ? 10 * VAL[m.captured] - VAL[m.piece] / 10 : 0) + (m.promotion ? VAL[m.promotion] : 0)
function qsearch(game, alpha, beta) {
  nodes++
  const stand = (game.turn() === 'w' ? 1 : -1) * evaluate(game)
  if (stand >= beta) return beta
  if (stand > alpha) alpha = stand
  const caps = game._moves().filter(m => m.captured || m.promotion).sort((a, b) => orderScore(b) - orderScore(a))
  for (const m of caps) {
    game._makeMove(m); const sc = -qsearch(game, -beta, -alpha); game._undoMove()
    if (sc >= beta) return beta
    if (sc > alpha) alpha = sc
  }
  return alpha
}
function search(game, depth, alpha, beta, ply) {
  if ((nodes++ & 2047) === 0 && deadline && Date.now() > deadline) { aborted = true; return 0 }
  if (depth === 0) return qsearch(game, alpha, beta)
  const moves = game._moves().sort((a, b) => orderScore(b) - orderScore(a))
  if (!moves.length) return game.inCheck() ? -MATE + ply : 0
  if (game.isDraw()) return 0
  let best = -Infinity
  for (const m of moves) {
    game._makeMove(m)
    const sc = -search(game, depth - 1, -beta, -alpha, ply + 1)
    game._undoMove()
    if (aborted) return 0
    if (sc > best) best = sc
    if (best > alpha) alpha = best
    if (alpha >= beta) break
  }
  return best
}
// Tiny original opening book (standard first moves), keyed by position.
const BOOK = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b': ['e7e5', 'c7c5', 'e7e6', 'c7c6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b': ['d7d5', 'g8f6', 'e7e6'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w': ['g1f3', 'f1c4', 'd2d4'],
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w': ['g1f3', 'c2c3', 'd2d4'],
  'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w': ['c2c4', 'g1f3', 'c1g5'],
}
const sqName = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 4))
export const LEVELS = {
  casual: { label: 'Casual', depth: 2, blunder: 0.4, budget: 250, elo: '~500', note: 'Learns with you. Makes human mistakes.' },
  club: { label: 'Club', depth: 3, blunder: 0.08, budget: 450, elo: '~1100', note: 'A fair fight for improving players.' },
  master: { label: 'Master', depth: 5, blunder: 0, budget: 1100, elo: '~1900', note: 'Full search with quiescence + opening book.' },
}
export function bestMove(fen, level = 'club') {
  const cfg = LEVELS[level] || LEVELS.club
  const game = new Chess(fen)
  const moves = game._moves()
  if (!moves.length) return null
  const toPublic = (m, extra = {}) => ({ from: sqName(m.from), to: sqName(m.to), promotion: m.promotion || undefined, piece: m.piece, captured: m.captured, color: m.color, ...extra })
  const t0 = Date.now()
  if (level !== 'casual') {
    const book = BOOK[fen.split(' ').slice(0, 2).join(' ')]
    if (book) {
      const pick = book[Math.floor(Math.random() * book.length)]
      const m = moves.find(x => sqName(x.from) + sqName(x.to) === pick)
      if (m) return toPublic(m, { book: true, ms: 0 })
    }
  }
  nodes = 0; aborted = false; deadline = t0 + cfg.budget
  let scored = null
  for (let depth = 1; depth <= cfg.depth; depth++) {
    aborted = false
    const rows = []
    let alpha = -Infinity
    const ordered = [...moves].sort((a, b) => orderScore(b) - orderScore(a))
    if (scored) ordered.sort((a, b) => (scored.find(r => r.m === b)?.s ?? -1e9) - (scored.find(r => r.m === a)?.s ?? -1e9))
    for (const m of ordered) {
      game._makeMove(m)
      const sc = -search(game, depth - 1, -Infinity, -alpha, 1)
      game._undoMove()
      if (aborted) break
      rows.push({ m, s: sc })
      if (sc > alpha) alpha = sc
    }
    if (!aborted && rows.length === moves.length) scored = rows.sort((a, b) => b.s - a.s)
    if (Date.now() > deadline) break
  }
  deadline = 0
  if (!scored) scored = moves.map(m => ({ m, s: 0 }))
  let pick = scored[0]
  if (Math.random() < cfg.blunder && scored.length > 1) {
    // Human-ish mistake: pick from the weaker half, never a forced mate against itself if avoidable.
    const pool = scored.slice(Math.floor(scored.length / 2)).filter(r => r.s > -MATE + 100)
    if (pool.length) pick = pool[Math.floor(Math.random() * pool.length)]
  } else if (level === 'club' && scored.length > 2 && Math.random() < 0.25) {
    pick = scored[Math.floor(Math.random() * Math.min(3, scored.length))]
  }
  const jitter = level === 'master' ? 0 : Math.random() * 10
  return toPublic(pick.m, { score: Math.round(pick.s + jitter), nodes, ms: Date.now() - t0 })
}
export const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
export const PIECE_NAME = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' }
