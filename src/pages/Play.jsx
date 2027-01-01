import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Bot, Users, Flag, Handshake, RotateCcw, Undo2, RefreshCw, Crown, Copy, Globe, Swords, ChevronLeft, Timer, Lock } from 'lucide-react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { usePrefs } from '../lib/prefs.js'
import { Box, Square } from 'lucide-react'
import { Button, Segmented, Eyebrow } from '../components/ui.jsx'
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
const fmt = (s) => {
  if (s == null) return '∞'
  if (s < 20) return `${Math.floor(s)}.${Math.floor((s % 1) * 10)}`
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

export default function Play() {
  const { view, setView, profile, openAuth } = usePrefs()
  const [params] = useSearchParams()
  const [stage, setStage] = useState('lobby') // lobby | game
  const [lobbyMode, setLobbyMode] = useState(() => ['ai','local','online'].includes(params.get('mode')) ? params.get('mode') : 'ai')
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
  const histRef = useRef(null)
  const game = useMemo(() => { const g = new Chess(); try { g.load(fen) } catch {} return g }, [fen])
  // keep a full-history game for SAN list
  const [history, setHistory] = useState([])
  useEffect(() => { const el = histRef.current; if (el) el.scrollTop = el.scrollHeight }, [history.length])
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
        const next = { ...c, [turn]: Math.max(0, +(c[turn] - 0.2).toFixed(2)) }
        if (next[turn] === 0) {
          const winner = turn === 'w' ? 'b' : 'w'
          finish('Time', mode === 'ai' ? (winner === playerColor ? 'Flag fall — you win on time.' : 'Flag fall — engine wins on time.') : `${winner === 'w' ? 'White' : 'Black'} wins on time.`,
            mode === 'ai' ? (winner === playerColor ? 'win' : 'loss') : null)
        }
        return next
      })
    }, 200)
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

  const PlayerBar = ({ color, caps, adv }) => {
    const active = game.turn() === color && !over
    const low = minutes && clocks[color] < 30
    const name = mode === 'ai' ? (color === playerColor ? (profile?.name || 'You') : 'Gambitra Engine') : (color === 'w' ? 'White' : 'Black')
    const sub = mode === 'ai' ? (color === playerColor ? (color === 'w' ? 'White pieces' : 'Black pieces') : `${LEVELS[level].label} · built-in engine`) : 'Local player'
    return (
      <div className="flex items-center justify-between gap-3 px-1 py-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${color === 'w' ? 'bg-[#f3ead8]' : 'bg-[#241611]'}`}>
            <Piece color={color} type="k" className="h-8 w-8" />
            {active && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-emerald-500" />}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 truncate text-[15px] font-extrabold leading-tight">{name}
              {thinking && color !== playerColor && mode === 'ai' && (
                <span className="flex gap-0.5" aria-label="thinking">{[0,1,2].map(i => <span key={i} className="think-dot h-1.5 w-1.5 rounded-full bg-[var(--accent)]" style={{ animationDelay: `${i * 0.18}s` }} />)}</span>
              )}
            </span>
            <span className="block truncate text-[11px] font-semibold text-[var(--muted)]">{sub}</span>
            <span className="mt-0.5 flex h-5 items-center overflow-hidden">
              <span className="flex -space-x-2">{caps.map((t, i) => <Piece key={i} color={color === 'w' ? 'b' : 'w'} type={t} className="h-5 w-5 shrink-0" />)}</span>
              {adv > 0 && <span className="ml-1.5 text-xs font-extrabold text-[var(--accent)]">+{adv}</span>}
            </span>
          </span>
        </div>
        <span className={`shrink-0 rounded-xl px-3.5 py-2 font-mono text-[22px] font-semibold tabular-nums leading-none ${low && active ? 'clock-low bg-[#d93a2b] text-white' : active ? 'text-white [background:var(--accent)]' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>
          {minutes ? fmt(clocks[color]) : '∞'}
        </span>
      </div>
    )
  }

  if (stage === 'lobby') {
    const MODES = [
      { id: 'ai', Icon: Bot, piece: ['b','k'], title: 'Vs Computer', sub: 'Three engine personalities. No waiting, instant rematch.' },
      { id: 'online', Icon: Globe, piece: ['w','q'], title: 'Play Online', sub: 'Real opponents, ratings, matchmaking — needs an account.' },
      { id: 'local', Icon: Users, piece: ['b','n'], title: 'Vs Friend', sub: 'Pass-and-play duel on this device.' },
    ]
    return (
      <div className="mx-auto w-full max-w-[1100px] px-4 pb-28 pt-6 sm:px-5 lg:pb-16 lg:pt-10">
        <Eyebrow>Play chess</Eyebrow>
        <h1 className="mt-1 text-4xl font-black sm:text-5xl">Choose your battle.</h1>
        <p className="mt-2 max-w-lg text-[15px] font-medium text-[var(--muted)]">Pick a mode, set the terms, then the board appears — like a real game lobby.</p>
        <div className="mt-7 grid gap-3 md:grid-cols-3" role="group" aria-label="Game mode">
          {MODES.map(({ id, Icon, piece, title, sub }, i) => (
            <motion.button key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.4 }}
              onClick={() => setLobbyMode(id)} aria-pressed={lobbyMode === id}
              className={`group relative overflow-hidden rounded-3xl p-5 text-left transition hover:-translate-y-1 ${lobbyMode === id ? 'bg-[var(--surface)] ring-[3px] ring-[var(--accent)]' : 'bg-[var(--surface)] ring-1 ring-[var(--line)]'}`}>
              <Piece color={piece[0]} type={piece[1]} className="pointer-events-none absolute -bottom-6 -right-3 h-32 w-32 opacity-[0.13] transition group-hover:scale-110" />
              <span className="relative flex items-center justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${lobbyMode === id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface2)] text-[var(--accent)]'}`}><Icon size={22} /></span>
                {id === 'online' && <span className="flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[var(--muted)]"><Lock size={11} />Account</span>}
              </span>
              <span className="relative mt-4 block text-xl font-black">{title}</span>
              <span className="relative mt-1 block text-[13.5px] font-semibold leading-snug text-[var(--muted)]">{sub}</span>
            </motion.button>
          ))}
        </div>
        <motion.section key={lobbyMode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
          className="mt-4 rounded-3xl bg-[var(--surface)] p-5 sm:p-6">
          {lobbyMode === 'online' ? (
            <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-2xl font-black">{profile ? `Almost there, ${profile.name}.` : 'Online needs an account.'}</h2>
                <p className="mt-1.5 max-w-md text-sm font-medium leading-relaxed text-[var(--muted)]">
                  Matchmaking, ratings and cloud games arrive in <strong className="text-[var(--ink)]">Phase 7</strong> with Supabase accounts.
                  {profile ? ' Your guest profile is saved on this device — it becomes your arena name when accounts open.' : ' Create a guest profile now so your name is ready on day one.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-extrabold">
                  {['Bullet 1+0', 'Blitz 3+2', 'Rapid 10+0', 'Rated ladder'].map(t => <span key={t} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[var(--muted)]">{t} · soon</span>)}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                {!profile && <Button size="lg" onClick={() => openAuth('signup')}>Sign Up Free</Button>}
                <Button size="lg" variant="soft" onClick={() => setLobbyMode('ai')}><Bot size={18} />Play Vs Computer instead</Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div>
                {lobbyMode === 'ai' && <>
                  <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Choose your opponent</p>
                  <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Difficulty">
                    {Object.entries(LEVELS).map(([k, v], i) => (
                      <button key={k} onClick={() => setLevel(k)} aria-pressed={level === k}
                        className={`rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 ${level === k ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface2)]'}`}>
                        <Piece color="b" type={['p','n','q'][i]} className="h-11 w-11" />
                        <span className="mt-1.5 block text-[15px] font-black leading-tight">{v.label}</span>
                        <span className={`block text-[11.5px] font-bold leading-snug ${level === k ? 'opacity-75' : 'text-[var(--muted)]'}`}>{v.note}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mb-2.5 mt-6 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Play as</p>
                  <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Play as">
                    {[['w','White'],['random','Random'],['b','Black']].map(([c, label]) => (
                      <button key={c} onClick={() => setPlayerColor(c === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : c)} aria-pressed={c !== 'random' && playerColor === c}
                        className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold transition ${c !== 'random' && playerColor === c ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface2)]'}`}>
                        {c === 'random' ? <><Piece color="w" type="k" className="h-7 w-7" /><Piece color="b" type="k" className="-ml-4 h-7 w-7" /></> : <Piece color={c} type="k" className="h-7 w-7" />}{label}
                      </button>
                    ))}
                  </div>
                </>}
                {lobbyMode === 'local' && <>
                  <h2 className="text-2xl font-black">Two players, one board.</h2>
                  <p className="mt-1.5 max-w-md text-sm font-medium leading-relaxed text-[var(--muted)]">White sits at the bottom. Pass the device after every move — trash talk encouraged, takebacks negotiable.</p>
                  <div className="mt-4 flex items-end gap-2"><Piece color="w" type="k" className="h-16 w-16" /><Piece color="b" type="q" className="h-20 w-20" /><Piece color="w" type="n" className="h-14 w-14" /></div>
                </>}
                <p className="mb-2.5 mt-6 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]"><Timer size={13} />Time control</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Clock">
                  {[[0,'Unlimited'],[1,'Bullet · 1m'],[3,'Blitz · 3m'],[5,'Blitz · 5m'],[10,'Rapid · 10m']].map(([m, label]) => (
                    <button key={m} onClick={() => setMinutes(m)} aria-pressed={minutes === m}
                      className={`rounded-full px-4 py-2.5 text-[13px] font-extrabold transition ${minutes === m ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface2)] text-[var(--muted)] hover:text-[var(--ink)]'}`}>{label}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-end gap-3 rounded-3xl bg-[var(--surface2)] p-5">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Match summary</p>
                <p className="text-lg font-black leading-snug">
                  {lobbyMode === 'ai' ? `${profile?.name || 'You'} (${playerColor === 'w' ? 'White' : 'Black'}) vs ${LEVELS[level].label} Engine` : 'White vs Black · local duel'}
                </p>
                <p className="text-sm font-semibold text-[var(--muted)]">{minutes ? `${minutes} minutes each` : 'No clock'} · {view === '3d' ? '3D arena board' : '2D board'}</p>
                <Segmented label="Board view" value={view} onChange={setView} options={[
                  { value: '2d', label: '2D board', icon: <Square size={15} /> },
                  { value: '3d', label: '3D arena', icon: <Box size={15} /> }]} />
                <Button size="lg" className="w-full" onClick={() => { setMode(lobbyMode); newGame({ mode: lobbyMode }); setStage('game') }}>
                  <Swords size={19} />Start Game
                </Button>
              </div>
            </div>
          )}
        </motion.section>
        <p className="mt-4 text-center text-[13px] font-semibold text-[var(--muted)]">
          Phase 1 opponent is the built-in Gambitra Engine. Stockfish joins Analysis Studio in Phase 2. <Link to="/#daily" className="font-extrabold text-[var(--accent)]">Or solve today’s puzzle →</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-4 pb-28 pt-5 sm:px-5 lg:grid-cols-[minmax(0,660px)_1fr] lg:pb-12">
      <div className="flex flex-col gap-1.5">
        <PlayerBar color={topColor} caps={capByTop} adv={-diff} />
        <div className="relative">
          <Board game={game} orientation={orientation} onMove={onBoardMove} interactive={!over} />
          {promo && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
              <div className="rounded-3xl bg-[var(--surface)] p-5 text-center">
                <p className="mb-3 font-sans tracking-tight text-xl font-semibold">Promote to</p>
                <div className="flex gap-2">
                  {['q', 'r', 'b', 'n'].map(t => (
                    <button key={t} onClick={() => { const m = promo; setPromo(null); applyMove({ from: m.from, to: m.to, promotion: t }) }}
                      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface2)] text-5xl transition hover:bg-[color-mix(in_srgb,var(--surface2)_65%,var(--accent)_35%)]" aria-label={`Promote to ${t}`}>
                      <Piece color={game.turn()} type={t} className="h-14 w-14" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {over && (
            <div className="absolute inset-x-4 bottom-4 z-20 rounded-3xl bg-[#171008]/92 p-5 text-center text-cream">
              <Crown className="mx-auto mb-1 text-brass" size={22} />
              <p className="font-sans tracking-tight text-2xl font-bold">{over.title}</p>
              <p className="text-sm text-cream/80">{over.detail}</p>
              <button onClick={() => newGame()} className="mt-3 rounded-full px-6 py-2.5 text-sm font-bold text-white transition hover:opacity-90 [background:var(--accent)]">Rematch</button>
            </div>
          )}
        </div>
        <PlayerBar color={orientation} caps={capByBottom} adv={diff} />
        <p className="px-1 pt-1.5 text-sm font-bold text-[var(--muted)]" role="status">{status}</p>
      </div>

      <aside className="flex flex-col gap-4">
        <div>
          <button onClick={() => setStage('lobby')} className="mb-2 inline-flex items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]"><ChevronLeft size={15} />Back to lobby</button>
          <Eyebrow>{mode === 'ai' ? `Vs Computer · ${LEVELS[level].label}` : 'Vs Friend · Local'}</Eyebrow>
          <h1 className="mt-1 text-4xl font-black">The board is set.</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Phase 1 opponent is the built-in Gambitra Engine. Stockfish joins in Analysis Studio (Phase 2).</p>
        </div>
        <section className="rounded-3xl bg-[var(--surface)] p-5">
          <Segmented label="Board view" value={view} onChange={setView} options={[
            { value: '2d', label: '2D board', icon: <Square size={15} /> },
            { value: '3d', label: '3D hall', icon: <Box size={15} /> }]} />
          <Segmented label="Mode" className="mt-2.5" value={mode} onChange={(m) => { setMode(m); newGame({ mode: m }) }} options={[
            { value: 'ai', label: 'Vs Engine', icon: <Bot size={15} /> },
            { value: 'local', label: 'Local 2P', icon: <Users size={15} /> }]} />
          {mode === 'ai' && <>
            <p className="mb-2 mt-5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Difficulty</p>
            <Segmented label="Difficulty" value={level} onChange={setLevel}
              options={Object.entries(LEVELS).map(([k, v]) => ({ value: k, label: v.label }))} />
            <p className="mt-1.5 text-[13px] font-medium text-[var(--muted)]">{LEVELS[level].note}</p>
            <p className="mb-2 mt-5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Play as</p>
            <Segmented label="Play as" value={playerColor} onChange={(c) => { setPlayerColor(c); newGame({ playerColor: c }) }}
              options={[{ value: 'w', label: 'White' }, { value: 'b', label: 'Black' }]} />
          </>}
          <p className="mb-2 mt-5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Clock</p>
          <Segmented label="Clock" value={minutes} onChange={(m) => { setMinutes(m); newGame({ minutes: m }) }}
            options={[0, 1, 3, 5, 10].map(m => ({ value: m, label: m === 0 ? 'None' : `${m}m` }))} />
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button onClick={() => newGame()}><RefreshCw size={16} />New game</Button>
            <Button variant="soft" onClick={undo} disabled={!history.length}><Undo2 size={16} />Undo</Button>
            <Button variant="soft" onClick={offerDraw} disabled={!!over}><Handshake size={16} />Offer draw</Button>
            <Button variant="danger" onClick={resign} disabled={!!over}><Flag size={16} />Resign</Button>
          </div>
          <button onClick={() => { setPlayerColor(playerColor === 'w' ? 'b' : 'w'); newGame({ playerColor: playerColor === 'w' ? 'b' : 'w' }) }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2 text-[13px] font-bold text-[var(--muted)] transition hover:text-[var(--ink)]">
            <RotateCcw size={14} />Flip sides &amp; restart</button>
        </section>
        <section className="min-h-40 flex-1 overflow-hidden rounded-3xl bg-[var(--surface)]">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">Move history{history.length > 0 && ` · ${Math.ceil(history.length / 2)} moves`}</p>
            <button onClick={() => { navigator.clipboard?.writeText(gameRef.current.pgn() || ''); setStatus('PGN copied to clipboard.') }}
              disabled={!history.length}
              className="flex items-center gap-1.5 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition enabled:hover:text-[var(--accent)] disabled:opacity-40">
              <Copy size={13} />Copy PGN
            </button>
          </div>
          {pairs.length === 0 ? <p className="px-4 py-3 text-sm text-[var(--muted)]">No moves yet. e4 is a classic for a reason.</p> : (
            <div ref={histRef} className="max-h-72 overflow-y-auto">
              <table className="w-full border-collapse font-mono text-sm">
                <thead className="sticky top-0 bg-[var(--surface2)] text-left text-[11px] uppercase tracking-widest text-[var(--muted)]">
                  <tr><th className="w-12 px-3 py-1.5 font-bold">#</th><th className="px-3 py-1.5 font-bold">White</th><th className="px-3 py-1.5 font-bold">Black</th></tr>
                </thead>
                <tbody>
                  {pairs.map(([w, b], i) => (
                    <tr key={i} className={i % 2 ? 'bg-[var(--surface2)]/50' : ''}>
                      <td className="px-3 py-1.5 text-[var(--muted)]">{i + 1}</td>
                      <td className={`px-3 py-1.5 ${history.length === i * 2 + 1 ? 'bg-[var(--accent)] font-bold text-white dark:text-[#171208]' : ''}`}>{w}</td>
                      <td className={`px-3 py-1.5 ${history.length === i * 2 + 2 ? 'bg-[var(--accent)] font-bold text-white dark:text-[#171208]' : ''}`}>{b || '…'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </aside>
    </div>
  )
}
