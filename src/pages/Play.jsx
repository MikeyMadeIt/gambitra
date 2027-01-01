import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Bot, Users, Flag, Handshake, RotateCcw, Undo2, RefreshCw, Crown } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { usePrefs } from '../lib/prefs.js'
import { Box, Square } from 'lucide-react'
import { bestMove, evaluate, GLYPH, LEVELS } from '../lib/engine.js'
import { recordGame } from '../lib/store.js'

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
function captured(game, color) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }
  const now = { p: 0, n: 0, b: 0, r: 0, q: 0 }
  game.board().flat().forEach(p => { if (p && p.color === color && now[p.type] !== undefined) now[p.type]++ })
  const lost = []
  Object.keys(start).forEach(t => { for (let i = 0; i < start[t] - now[t]; i++) lost.push(t) })
  return lost.sort((a, b) => VAL[b] - VAL[a])
}
const fmt = (s) => s == null ? '∞' : `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`

export default function Play() {
  const { view, setView } = usePrefs()
  const [fen, setFen] = useState(() => new Chess().fen())
  const [mode, setMode] = useState('ai')           // ai | local
  const [playerColor, setPlayerColor] = useState('w')
  const [level, setLevel] = useState('club')
  const [minutes, setMinutes] = useState(10)
  const [clocks, setClocks] = useState({ w: 600, b: 600 })
  const [status, setStatus] = useState('Your move. Think beyond it.')
  const [over, setOver] = useState(null)           // {title, detail}
  const [promo, setPromo] = useState(null)
  const [thinking, setThinking] = useState(false)
  const gameRef = useRef(new Chess())
  const recordedRef = useRef(false)
  const game = useMemo(() => { const g = new Chess(); try { g.load(fen) } catch {} return g }, [fen])
  // keep a full-history game for SAN list
  const [history, setHistory] = useState([])
  const sync = useCallback(() => { setFen(gameRef.current.fen()); setHistory(gameRef.current.history()) }, [])

  const finish = useCallback((title, detail, result) => {
    setOver({ title, detail }); setStatus(detail)
    if (!recordedRef.current && mode === 'ai' && result) {
      recordedRef.current = true
      recordGame(result, { mode: `vs ${LEVELS[level].label}`, moves: gameRef.current.history().length, color: playerColor === 'w' ? 'White' : 'Black' })
    }
  }, [mode, level, playerColor])

  const checkEnd = useCallback(() => {
    const g = gameRef.current
    if (g.isCheckmate()) {
      const winner = g.turn() === 'w' ? 'b' : 'w'
      const youWin = mode === 'ai' && winner === playerColor
      finish('Checkmate', mode === 'ai' ? (youWin ? 'You win. The board bowed to you.' : 'Gambitra Engine wins this one.') : `${winner === 'w' ? 'White' : 'Black'} wins by checkmate.`,
        mode === 'ai' ? (youWin ? 'win' : 'loss') : null)
      return true
    }
    if (g.isStalemate()) { finish('Stalemate', 'No legal moves. Honours shared.', 'draw'); return true }
    if (g.isDraw()) { finish('Draw', g.isThreefoldRepetition() ? 'Threefold repetition.' : g.isInsufficientMaterial() ? 'Insufficient material.' : 'Fifty-move rule.', 'draw'); return true }
    return false
  }, [finish, mode, playerColor])

  const applyMove = useCallback((m) => {
    const g = gameRef.current
    try { g.move(m) } catch { return false }
    sync()
    if (!checkEnd()) setStatus(g.inCheck() ? 'Check! Defend the king.' : g.turn() === 'w' ? 'White to move.' : 'Black to move.')
    return true
  }, [sync, checkEnd])

  // AI turn
  useEffect(() => {
    if (mode !== 'ai' || over) return
    const g = gameRef.current
    if (g.turn() === playerColor || g.isGameOver()) return
    setThinking(true); setStatus('Gambitra Engine is thinking…')
    const t = setTimeout(() => {
      const m = bestMove(g.fen(), level)
      setThinking(false)
      if (m) applyMove({ from: m.from, to: m.to, promotion: m.promotion || 'q' })
    }, 450)
    return () => { clearTimeout(t); setThinking(false) }
  }, [fen, mode, over, playerColor, level, applyMove])

  // Clock
  useEffect(() => {
    if (!minutes || over || history.length === 0) return
    const iv = setInterval(() => {
      setClocks(c => {
        const turn = gameRef.current.turn()
        const next = { ...c, [turn]: Math.max(0, c[turn] - 1) }
        if (next[turn] === 0) {
          const winner = turn === 'w' ? 'b' : 'w'
          finish('Time', mode === 'ai' ? (winner === playerColor ? 'Flag fall — you win on time.' : 'Flag fall — engine wins on time.') : `${winner === 'w' ? 'White' : 'Black'} wins on time.`,
            mode === 'ai' ? (winner === playerColor ? 'win' : 'loss') : null)
        }
        return next
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [minutes, over, history.length, finish, mode, playerColor])

  function newGame(next = {}) {
    const m = next.mode ?? mode, c = next.playerColor ?? playerColor, mins = next.minutes ?? minutes
    gameRef.current = new Chess(); recordedRef.current = false
    setOver(null); setPromo(null); setClocks({ w: mins * 60, b: mins * 60 })
    setStatus(m === 'ai' ? (c === 'w' ? 'Your move. Think beyond it.' : 'Engine opens. Watch the centre.') : 'White to move. Local duel — pass and play.')
    sync()
  }
  function onBoardMove(m) {
    if (over || thinking) return
    if (mode === 'ai' && gameRef.current.turn() !== playerColor) return
    if (m.needsPromo) { setPromo(m); return }
    applyMove(m)
  }
  function undo() {
    if (thinking) return
    const g = gameRef.current
    g.undo(); if (mode === 'ai' && g.turn() !== playerColor) g.undo()
    setOver(null); recordedRef.current = false; sync(); setStatus('Taken back. Choose better.')
  }
  function resign() {
    if (over) return
    if (mode === 'ai') finish('Resigned', 'You resigned. Review it, learn, rematch.', 'loss')
    else finish('Resigned', `${gameRef.current.turn() === 'w' ? 'White' : 'Black'} resigned. ${gameRef.current.turn() === 'w' ? 'Black' : 'White'} wins.`, null)
  }
  function offerDraw() {
    if (over) return
    if (mode === 'local') { finish('Draw agreed', 'Both players shake hands.', 'draw'); return }
    const ev = evaluate(gameRef.current) * (playerColor === 'w' ? 1 : -1)
    if (ev > 150 || history.length > 60) finish('Draw accepted', 'The engine respects your position. Draw.', 'draw')
    else setStatus('Draw declined. The engine smells blood — keep fighting.')
  }
  const orientation = mode === 'ai' ? playerColor : 'w'
  const topColor = orientation === 'w' ? 'b' : 'w'
  const capByTop = captured(game, orientation)      // pieces top player captured from bottom
  const capByBottom = captured(game, topColor)
  const diff = capByBottom.reduce((s, t) => s + VAL[t], 0) - capByTop.reduce((s, t) => s + VAL[t], 0)
  const pairs = []
  for (let i = 0; i < history.length; i += 2) pairs.push([history[i], history[i + 1]])

  const PlayerBar = ({ color, caps, adv }) => (
    <div className="flex items-center justify-between gap-3 px-1 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <Piece color={color} type="k" className="h-7 w-7 shrink-0" />
        <span className="truncate text-sm font-semibold">{mode === 'ai' ? (color === playerColor ? 'You' : `Gambitra Engine · ${LEVELS[level].label}`) : (color === 'w' ? 'White' : 'Black')}</span>
        <span className="flex -space-x-2.5 overflow-hidden">{caps.map((t, i) => <Piece key={i} color={color === 'w' ? 'b' : 'w'} type={t} className="h-6 w-6 shrink-0" />)}</span>
        {adv > 0 && <span className="text-xs font-bold text-[var(--accent)]">+{adv}</span>}
      </div>
      <span className={`rounded-md px-2.5 py-1 font-mono text-base font-semibold ${game.turn() === color && !over ? 'text-white [background:var(--accent)]' : 'bg-[var(--surface2)] text-[var(--muted)]'} ${minutes && clocks[color] < 30 ? '!bg-[#b23a2e] !text-white' : ''}`}>{minutes ? fmt(clocks[color]) : '∞'}</span>
    </div>
  )

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pb-24 pt-6 lg:grid-cols-[minmax(0,600px)_1fr] lg:pb-10">
      <div>
        <PlayerBar color={topColor} caps={capByTop} adv={-diff} />
        <div className="relative">
          <Board game={game} orientation={orientation} onMove={onBoardMove} interactive={!over} />
          {promo && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-center shadow-2xl">
                <p className="mb-3 font-display text-xl font-semibold">Promote to</p>
                <div className="flex gap-2">
                  {['q', 'r', 'b', 'n'].map(t => (
                    <button key={t} onClick={() => { const m = promo; setPromo(null); applyMove({ from: m.from, to: m.to, promotion: t }) }}
                      className="flex h-16 w-16 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface2)] text-5xl transition hover:border-[var(--accent)]" aria-label={`Promote to ${t}`}>
                      <Piece color={game.turn()} type={t} className="h-14 w-14" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {over && (
            <div className="absolute inset-x-4 bottom-4 z-20 rounded-2xl border border-[var(--accent)] bg-[#171008]/92 p-4 text-center text-cream shadow-2xl">
              <Crown className="mx-auto mb-1 text-brass" size={22} />
              <p className="font-display text-2xl font-bold">{over.title}</p>
              <p className="text-sm text-cream/80">{over.detail}</p>
              <button onClick={() => newGame()} className="mt-3 rounded-full px-5 py-2 text-sm font-bold text-white transition hover:opacity-90 [background:var(--accent)]">Rematch</button>
            </div>
          )}
        </div>
        <PlayerBar color={orientation} caps={capByBottom} adv={diff} />
        <p className="px-1 pt-1 text-sm text-[var(--muted)]" role="status">{status}</p>
      </div>

      <aside className="flex flex-col gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Play</p>
          <h1 className="font-display text-4xl font-bold leading-tight">The board is set.</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Phase 1 opponent is the built-in Gambitra Engine. Stockfish joins in Analysis Studio (Phase 2).</p>
        </div>
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="mb-3 grid grid-cols-2 gap-2" role="group" aria-label="Board view">
            {[['2d', Square, '2D board'], ['3d', Box, '3D board']].map(([v, Icon, label]) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${view === v ? 'border-transparent text-white [background:var(--accent)]' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}><Icon size={16} />{label}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Mode">
            {[['ai', Bot, 'Vs Engine'], ['local', Users, 'Local 2P']].map(([m, Icon, label]) => (
              <button key={m} onClick={() => { setMode(m); newGame({ mode: m }) }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${mode === m ? 'border-transparent text-white [background:var(--accent)]' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}><Icon size={17} />{label}</button>
            ))}
          </div>
          {mode === 'ai' && <>
            <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Difficulty</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(LEVELS).map(([k, v]) => (
                <button key={k} onClick={() => setLevel(k)} className={`rounded-xl border px-2 py-2 text-sm font-semibold transition ${level === k ? 'border-transparent text-white [background:var(--accent)]' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}>{v.label}</button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-[var(--muted)]">{LEVELS[level].note}</p>
            <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Play as</p>
            <div className="grid grid-cols-2 gap-2">
              {[['w', 'White'], ['b', 'Black']].map(([c, label]) => (
                <button key={c} onClick={() => { setPlayerColor(c); newGame({ playerColor: c }) }}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${playerColor === c ? 'border-transparent text-white [background:var(--accent)]' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}>{label}</button>
              ))}
            </div>
          </>}
          <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Clock</p>
          <div className="grid grid-cols-4 gap-2">
            {[0, 3, 5, 10].map(m => (
              <button key={m} onClick={() => { setMinutes(m); newGame({ minutes: m }) }}
                className={`rounded-xl border px-2 py-2 text-sm font-semibold transition ${minutes === m ? 'border-transparent text-white [background:var(--accent)]' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}>{m === 0 ? 'None' : `${m} min`}</button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => newGame()} className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-white transition hover:opacity-90 [background:var(--accent)]"><RefreshCw size={16} />New game</button>
            <button onClick={undo} disabled={!history.length} className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm font-semibold transition enabled:hover:border-[var(--accent)] disabled:opacity-40"><Undo2 size={16} />Undo</button>
            <button onClick={offerDraw} disabled={!!over} className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm font-semibold transition enabled:hover:border-[var(--accent)] disabled:opacity-40"><Handshake size={16} />Offer draw</button>
            <button onClick={resign} disabled={!!over} className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm font-semibold text-[#c0453a] transition enabled:hover:border-[#c0453a] disabled:opacity-40"><Flag size={16} />Resign</button>
          </div>
          <button onClick={() => { setPlayerColor(playerColor === 'w' ? 'b' : 'w'); newGame({ playerColor: playerColor === 'w' ? 'b' : 'w' }) }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--line)] px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--ink)]"><RotateCcw size={14} />Flip sides &amp; restart</button>
        </section>
        <section className="min-h-40 flex-1 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Moves {history.length > 0 && `· ${history.length} ply`}</p>
          {pairs.length === 0 ? <p className="text-sm text-[var(--muted)]">No moves yet. e4 is a classic for a reason.</p> : (
            <ol className="grid max-h-64 grid-cols-1 gap-y-0.5 overflow-y-auto font-mono text-sm">
              {pairs.map(([w, b], i) => (
                <li key={i} className={`grid grid-cols-[2.2rem_1fr_1fr] rounded px-1.5 py-0.5 ${i === pairs.length - 1 ? 'bg-[var(--surface2)] font-semibold' : ''}`}>
                  <span className="text-[var(--muted)]">{i + 1}.</span><span>{w}</span><span>{b || ''}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </aside>
    </div>
  )
}
