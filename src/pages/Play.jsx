import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Bot, Users, Flag, Handshake, RotateCcw, Undo2, RefreshCw, Crown, Copy, Swords, ChevronLeft, ChevronRight, Timer, Music, Volume2, VolumeX, DoorOpen, Lightbulb, Microscope } from 'lucide-react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Board from '../components/Board.jsx'
import Piece, { PixelAvatar } from '../components/Piece.jsx'
import { sfx, setMusic } from '../lib/sound.js'
import { usePrefs } from '../lib/prefs.js'
import { Box, Square } from 'lucide-react'
import { Button, Segmented, Eyebrow } from '../components/ui.jsx'
import { bestMove, evaluate, GLYPH, LEVELS } from '../lib/engine.js'
import { recordGame } from '../lib/store.js'
import { analyzeFen } from '../lib/stockfish.js'
import PixelIcon from '../components/PixelIcon.jsx'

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
  const { view, setView, settings } = usePrefs()
  const [params] = useSearchParams()
  const [stage, setStage] = useState('lobby') // lobby | game
  const [lobbyMode, setLobbyMode] = useState(() => ['ai','local'].includes(params.get('mode')) ? params.get('mode') : 'ai')
  const [fen, setFen] = useState(() => new Chess().fen())
  const [mode, setMode] = useState('ai')           // ai | local
  const [playerColor, setPlayerColor] = useState(settings.color === 'b' ? 'b' : 'w')
  const [viewPly, setViewPly] = useState(null)
  const recordedRef = useRef(false)
  const [level, setLevel] = useState(settings.level || 'club')
  const [minutes, setMinutes] = useState(settings.minutes ?? 10)
  const [increment, setIncrement] = useState(0)
  const [premove, setPremove] = useState(null)
  const [hintArrow, setHintArrow] = useState(null)
  const [hintBusy, setHintBusy] = useState(false)
  const lowTickedRef = useRef({})
  const [clocks, setClocks] = useState({ w: 600, b: 600 })
  const [status, setStatus] = useState('Your move. Think beyond it.')
  const [over, setOver] = useState(null)           // {title, detail}
  const [promo, setPromo] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [soundOn, setSoundOn] = useState(()=>localStorage.getItem('gambitra_sound')!=='0')
  const [musicOn, setMusicOn] = useState(false)
  const soundRef=useRef(soundOn); soundRef.current=soundOn
  const play=(k)=>{ if(soundRef.current) sfx[k]?.() }
  useEffect(()=>{ setMusic(musicOn); return ()=>setMusic(false) },[musicOn])
  useEffect(()=>{ document.body.classList.toggle('in-game', stage==='game'); return ()=>document.body.classList.remove('in-game') },[stage])
  const gameRef = useRef(new Chess())
  const histRef = useRef(null)
  const game = useMemo(() => { const g = new Chess(); try { g.load(fen) } catch {} return g }, [fen])
  // keep a full-history game for SAN list
  const [history, setHistory] = useState([])
  useEffect(() => { const el = histRef.current; if (el) el.scrollTop = el.scrollHeight }, [history.length])
  const sync = useCallback(() => { setFen(gameRef.current.fen()); setHistory(gameRef.current.history({verbose:true})) }, [])

  const finish = useCallback((title, detail, result) => {
    setOver({ title, detail, result }); setStatus(detail)
    // Every finished game counts locally on this device.
    if (!recordedRef.current && result) {
      recordedRef.current = true
      recordGame({ id: Date.now(), title: mode === 'ai' ? `Vs ${LEVELS[level].label} Engine` : 'Local duel', result,
        color: playerColor, pgn: gameRef.current.pgn(), moves: gameRef.current.history().length, date: Date.now() })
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
    let mv; try { mv = g.move(m) } catch { return false }
    if (minutes && increment) setClocks(c => ({ ...c, [mv.color]: +(c[mv.color] + increment).toFixed(2) }))
    setHintArrow(null)
    sync()
    if (g.isCheckmate()) play('win'); else if (g.inCheck()) play('check'); else if (mv.promotion) play('promote'); else if (mv.flags?.includes('k') || mv.flags?.includes('q')) play('castle'); else if (mv.captured) play('capture'); else play('move')
    if (!checkEnd()) setStatus(g.inCheck() ? 'Check! Defend the king.' : g.turn() === 'w' ? 'White to move.' : 'Black to move.')
    return true
  }, [sync, checkEnd, minutes, increment])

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
    }, 180)
    return () => { clearTimeout(t); setThinking(false) }
  }, [fen, mode, over, playerColor, level, applyMove])

  // Premove: fire the queued move the instant it becomes the player's turn.
  useEffect(() => {
    if (!premove || over || mode !== 'ai') return
    const g = gameRef.current
    if (g.turn() !== playerColor || g.isGameOver()) return
    const pm = premove; setPremove(null)
    const legal = g.moves({ square: pm.from, verbose: true }).some(m => m.to === pm.to)
    if (legal) { play('premove'); applyMove({ from: pm.from, to: pm.to, promotion: 'q' }) }
    else { play('illegal'); setStatus('Premove no longer legal — cancelled.') }
  }, [fen, premove, over, mode, playerColor, applyMove])

  // Clock
  useEffect(() => {
    if (!minutes || over || history.length === 0) return
    const iv = setInterval(() => {
      setClocks(c => {
        const turn = gameRef.current.turn()
        const next = { ...c, [turn]: Math.max(0, +(c[turn] - 0.2).toFixed(2)) }
        if (next[turn] <= 10 && next[turn] > 0 && Math.floor(next[turn]) !== Math.floor(c[turn])) play('tick')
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
    gameRef.current = new Chess()
    recordedRef.current = false; setViewPly(null)
    setOver(null); setPromo(null); setPremove(null); setHintArrow(null); lowTickedRef.current = {}; setClocks({ w: mins * 60, b: mins * 60 }); play('start')
    setStatus(m === 'ai' ? (c === 'w' ? 'Your move. Think beyond it.' : 'Engine opens. Watch the centre.') : 'White to move. Local duel — pass and play.')
    sync()
  }
  function onBoardMove(m) {
    if (over) return
    if (mode === 'ai' && gameRef.current.turn() !== playerColor) return
    if (m.needsPromo) { setPromo(m); return }
    applyMove(m)
  }
  async function showHint() {
    if (over || hintBusy || gameRef.current.isGameOver()) return
    if (mode === 'ai' && gameRef.current.turn() !== playerColor) { setStatus('Hint available on your turn.'); return }
    setHintBusy(true); setStatus('Stockfish is looking…')
    try {
      const { bestmove, info } = await analyzeFen(gameRef.current.fen(), { depth: 12 })
      if (bestmove && bestmove.length >= 4) {
        const g = new Chess(gameRef.current.fen())
        const mv = g.move({ from: bestmove.slice(0, 2), to: bestmove.slice(2, 4), promotion: bestmove[4] || 'q' })
        setHintArrow([bestmove.slice(0, 2), bestmove.slice(2, 4)])
        setStatus(`Hint: ${mv.san}${info?.mate != null ? ` · mate in ${Math.abs(info.mate)}` : info?.cp != null ? ` · eval ${(info.cp / 100).toFixed(2)}` : ''} (Stockfish)`)
        play('hint')
      }
    } catch {
      const m = bestMove(gameRef.current.fen(), 'master')
      if (m) { setHintArrow([m.from, m.to]); setStatus(`Hint: ${m.from}→${m.to} (built-in engine)`); play('hint') }
    } finally { setHintBusy(false) }
  }
  function undo() {
    if (thinking) return
    const g = gameRef.current
    g.undo(); if (mode === 'ai' && g.turn() !== playerColor) g.undo()
    setOver(null); setPremove(null); setHintArrow(null); sync(); setStatus('Takeback done. Your move again.')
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
  const viewGame = (() => { if (viewPly == null) return game; const g = new Chess(); history.slice(0, viewPly).forEach(m => { try { g.move({ from: m.from, to: m.to, promotion: m.promotion }) } catch {} }); return g })()
  const topColor = orientation === 'w' ? 'b' : 'w'
  const capByTop = captured(game, orientation)      // pieces top player captured from bottom
  const capByBottom = captured(game, topColor)
  const diff = capByBottom.reduce((s, t) => s + VAL[t], 0) - capByTop.reduce((s, t) => s + VAL[t], 0)
  const pairs = []
  for (let i = 0; i < history.length; i += 2) pairs.push([history[i], history[i + 1]])


  const eloOf = (color) => mode==='ai' ? (color===playerColor ? 'LOCAL' : (LEVELS[level]?.elo||'—')) : '—'
  const nameOf = (color) => mode==='ai' ? (color===playerColor ? 'YOU' : 'GAMBITRA CPU') : (color==='w'?'WHITE':'BLACK')
  const VsPlate = ({ color, caps, adv }) => {
    const active = game.turn()===color && !over
    const low = minutes && clocks[color] < 30
    return (
      <div className="vs-plate flex min-w-0 items-center gap-2.5 px-2.5 py-2 sm:gap-3 sm:px-3.5">
        <span className="shrink-0 overflow-hidden rounded-[10px] border border-white/15 bg-[#22301f]">
          <PixelAvatar variant={mode==='ai'&&color!==playerColor?'engine':'hero'} className="block h-10 w-10 sm:h-11 sm:w-11" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 leading-tight">
            <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${active?'bg-[#c9a227]':'bg-white/20'}`} />
            <span className="truncate text-[15px] font-extrabold tracking-tight sm:text-base">{nameOf(color)}</span>
            <span className="shrink-0 text-[12.5px] font-bold text-[#a9ad9c]">{eloOf(color)==='LOCAL' ? 'Local player' : eloOf(color)==='—' ? (color==='w'?'White':'Black') : `ELO ${eloOf(color)}`}</span>
            {thinking && color!==playerColor && mode==='ai' && <span className="flex shrink-0 gap-1">{[0,1,2].map(i=><span key={i} className="think-dot h-1.5 w-1.5 rounded-full bg-[#c9a227]" style={{animationDelay:`${i*.18}s`}}/>)}</span>}
          </span>
          <span className="mt-0.5 flex h-[22px] items-center overflow-hidden">
            {caps.length===0
              ? <span className="text-[12px] font-semibold text-white/35">No captures yet</span>
              : <span className="flex -space-x-1">{caps.map((t,i)=><Piece key={i} color={color==='w'?'b':'w'} type={t} className="h-[22px] w-[22px] shrink-0"/>)}</span>}
            {adv>0&&<span className="ml-1.5 text-[13px] font-extrabold text-[#8fbf6a]">+{adv}</span>}
          </span>
        </span>
        <span className={`shrink-0 rounded-[10px] px-2.5 py-1.5 text-[22px] font-extrabold leading-none tabular-nums tracking-tight sm:px-3 sm:text-[26px] ${low&&active?'clock-low bg-[#a03d3d] text-white':active?'bg-[#c9a227] text-[#241a05]':'bg-white/[0.07] text-[#cfc5a8]'}`}>{minutes?fmt(clocks[color]):'∞'}</span>
      </div>
    )
  }
  const turnText = over ? over.title.toUpperCase() : thinking ? 'CPU THINKING…' : mode==='ai' ? (game.turn()===playerColor?'YOUR TURN':'CPU TURN') : (game.turn()==='w'?'WHITE TO MOVE':'BLACK TO MOVE')


  if (stage === 'lobby') {
    const MODES = [
      { id: 'ai', piece: ['b','k'], title: 'Vs Computer', sub: 'Three engine personalities. Instant rematch, no waiting.', tag: 'Solo' },
      { id: 'local', piece: ['w','n'], title: 'Vs Friend', sub: 'Pass-and-play duel on this device.', tag: '2 players' },
    ]
    const start = () => { setMode(lobbyMode); newGame({ mode: lobbyMode }); setStage('game'); scrollTo({top:0}) }
    const summary = lobbyMode === 'ai'
      ? `You (${playerColor === 'w' ? 'White' : 'Black'}) vs ${LEVELS[level].label} · ELO ${LEVELS[level].elo}`
      : 'White vs Black · local duel'
    return (
      <div className="mx-auto w-full max-w-[980px] px-3.5 pb-36 pt-4 sm:px-5 sm:pt-6 lg:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>Play chess</Eyebrow>
            <h1 className="mt-1 text-[38px] font-extrabold leading-[0.95] tracking-tight sm:text-[52px]">Choose your battle</h1>
            <p className="mt-1.5 max-w-md text-[15px] font-medium text-[var(--muted)]">Pick a mode, set the terms, start. Everything saves on this device.</p>
          </div>
          <div className="hidden items-end gap-1 sm:flex" aria-hidden>
            <Piece color="b" type="q" className="h-16 w-16" /><Piece color="w" type="n" className="h-12 w-12" /><Piece color="b" type="r" className="h-14 w-14" />
          </div>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="group" aria-label="Game mode">
          {MODES.map(({ id, piece, title, sub, tag }, i) => (
            <motion.button key={id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.35 }}
              onClick={() => setLobbyMode(id)} aria-pressed={lobbyMode === id}
              className={`flex items-center gap-3.5 rounded-[18px] border p-4 text-left transition sm:p-5 ${lobbyMode === id
                ? 'border-[#c9a227] bg-[var(--surface)] shadow-[0_0_0_1px_#c9a227,0_16px_40px_rgba(0,0,0,.25)]'
                : 'border-[var(--line)] bg-[var(--surface)] opacity-75 hover:opacity-100'}`}>
              <span className="shrink-0 rounded-[14px] bg-[#ece0c8] p-1"><Piece color={piece[0]} type={piece[1]} className="h-12 w-12 sm:h-14 sm:w-14" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[19px] font-extrabold tracking-tight">{title}</span>
                  <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">{tag}</span>
                </span>
                <span className="mt-0.5 block text-[14px] font-medium leading-snug text-[var(--muted)]">{sub}</span>
              </span>
              <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${lobbyMode === id ? 'border-[#c9a227] bg-[#c9a227] text-[#241a05]' : 'border-[var(--line)] text-transparent'}`}><ChevronRight size={14} strokeWidth={3.5} /></span>
            </motion.button>
          ))}
        </div>

        <motion.section key={lobbyMode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
          className="px-panel mt-3 p-4 sm:p-6">
          {lobbyMode === 'ai' && <>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Opponent</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:gap-2.5" role="group" aria-label="Difficulty">
              {Object.entries(LEVELS).map(([k, v], i) => (
                <button key={k} onClick={() => setLevel(k)} aria-pressed={level === k}
                  className={`rounded-[16px] border p-3 text-left transition hover:-translate-y-0.5 sm:p-4 ${level === k
                    ? 'border-[#c9a227] bg-[var(--surface2)] shadow-[0_0_0_1px_#c9a227]'
                    : 'border-[var(--line)] bg-[var(--surface)]'}`}>
                  <span className="inline-block rounded-[12px] bg-[#ece0c8] p-0.5"><Piece color="b" type={['p','n','q'][i]} className="h-10 w-10 sm:h-12 sm:w-12" /></span>
                  <span className="mt-1.5 block text-[16px] font-extrabold leading-tight tracking-tight sm:text-[18px]">{v.label}</span>
                  <span className="block text-[12.5px] font-extrabold uppercase tracking-wider text-[#b98a1f]">ELO {v.elo}</span>
                  <span className="mt-1 hidden text-[13px] font-medium leading-snug text-[var(--muted)] min-[520px]:block">{v.note}</span>
                </button>
              ))}
            </div>
            <p className="mb-2.5 mt-6 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Play as</p>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5" role="group" aria-label="Play as">
              {[['w','White'],['random','Random'],['b','Black']].map(([c, label]) => (
                <button key={c} onClick={() => setPlayerColor(c === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : c)} aria-pressed={c !== 'random' && playerColor === c}
                  className={`flex min-h-[52px] items-center justify-center gap-1.5 rounded-[14px] border px-2 text-[15px] font-extrabold transition ${c !== 'random' && playerColor === c
                    ? 'border-[#c9a227] bg-[var(--surface2)] shadow-[0_0_0_1px_#c9a227]' : 'border-[var(--line)] bg-[var(--surface)]'}`}>
                  {c === 'random' ? <><Piece color="w" type="k" className="h-9 w-9" /><Piece color="b" type="k" className="-ml-3 h-9 w-9" /></> : <Piece color={c} type="k" className="h-8 w-8" />}{label}
                </button>
              ))}
            </div>
          </>}
          {lobbyMode === 'local' && (
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-end" aria-hidden><Piece color="w" type="k" className="h-16 w-16" /><Piece color="b" type="q" className="-ml-2 h-20 w-20" /></div>
              <div className="min-w-[220px] flex-1">
                <h2 className="text-[24px] font-extrabold tracking-tight">Two players, one board.</h2>
                <p className="mt-1 text-[14.5px] font-medium leading-relaxed text-[var(--muted)]">White sits at the bottom. Pass the device after every move — trash talk encouraged, takebacks negotiable.</p>
              </div>
            </div>
          )}
          <p className="mb-2.5 mt-6 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]"><Timer size={13} />Time control</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6" role="group" aria-label="Clock">
            {[[0,0,'Unlimited'],[1,0,'Bullet 1+0'],[3,2,'Blitz 3+2'],[5,3,'Blitz 5+3'],[10,5,'Rapid 10+5'],[10,0,'Rapid 10+0']].map(([m, inc, label]) => (
              <button key={label} onClick={() => { setMinutes(m); setIncrement(inc) }} aria-pressed={minutes === m && increment === inc}
                className={`min-h-[48px] rounded-[13px] border px-1.5 text-[13.5px] font-extrabold leading-tight transition ${minutes === m && increment === inc
                  ? 'border-[#c9a227] bg-[#c9a227] text-[#241a05]' : 'border-[var(--line)] bg-[var(--surface)]'}`}>{label}</button>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-extrabold tracking-tight">{summary}</p>
              <p className="text-[13.5px] font-semibold text-[var(--muted)]">{minutes ? `${minutes} min${increment ? ` + ${increment}s per move` : ''} each` : 'No clock'} · {view === '3d' ? '3D board' : '2D board'}</p>
            </div>
            <div className="w-full sm:w-[220px]">
              <Segmented label="Board view" value={view} onChange={setView} options={[
                { value: '2d', label: '2D', icon: <Square size={15} /> },
                { value: '3d', label: '3D', icon: <Box size={15} /> }]} />
            </div>
          </div>
        </motion.section>

        <div className="sticky bottom-[104px] z-30 mt-3 lg:bottom-8">
          <button onClick={start} className="px-btn px-green flex h-[60px] w-full items-center justify-center gap-2 px-10 text-[17px] shadow-[0_18px_44px_rgba(64,107,50,.45)]">
            <Swords size={20} />Start game
          </button>
        </div>
        <p className="mt-4 text-center text-[13.5px] font-semibold text-[var(--muted)]">
          Built-in engine with opening book + deep search. Stockfish powers Hint + Analysis.{' '}
          <Link to="/#daily" className="inline-flex min-h-11 items-center font-extrabold text-[var(--accent)]">Or solve today’s puzzle →</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-5 px-3 pb-32 pt-3 sm:px-5 lg:gap-8 lg:grid-cols-[minmax(0,660px)_minmax(0,1fr)] lg:pb-12 lg:pt-5">
      <div className="flex min-w-0 flex-col gap-2">
        <VsPlate color={topColor} caps={capByTop} adv={-diff} />
        <p className="flex items-center justify-center gap-2 py-0.5 text-[12px] font-extrabold uppercase tracking-[0.22em] text-[var(--muted)]" role="status">
          <span aria-hidden className={`h-2 w-2 rounded-full ${over?'bg-[#a03d3d]':thinking?'bg-[#c9a227] animate-pulse':'bg-[#5d9248]'}`} />{turnText}
          {premove && <span className="rounded-full bg-[#c9a227] px-2 py-0.5 text-[10.5px] tracking-wider text-[#241a05]">Premove {premove.from}→{premove.to}</span>}
        </p>
        <div className="relative">
          <Board sizeClass="w-full max-w-[600px]" game={viewGame} orientation={orientation} onMove={onBoardMove} interactive={!over && viewPly == null}
            movableColor={mode === 'ai' ? playerColor : null} premove={premove}
            onPremove={(pm) => { setPremove(pm); if (pm) { play('premove'); setStatus(`Premove queued: ${pm.from}→${pm.to}. Right-click or Esc cancels.`) } }}
            arrows={hintArrow ? [hintArrow] : []} />
          {promo && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
              <div className="px-panel p-5 text-center">
                <p className="mb-3 font-sans tracking-tight text-xl font-semibold">Promote to</p>
                <div className="flex gap-2">
                  {['q', 'r', 'b', 'n'].map(t => (
                    <button key={t} onClick={() => { const m = promo; setPromo(null); applyMove({ from: m.from, to: m.to, promotion: t }) }}
                      className="px-btn px-gold flex h-[72px] w-[72px] items-center justify-center" aria-label={`Promote to ${t}`}>
                      <Piece color={game.turn()} type={t} className="h-14 w-14" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {over && (
            <div className="px-panel absolute inset-x-2 bottom-2 z-20 overflow-hidden p-4 text-center sm:inset-x-4 sm:bottom-4 sm:p-5" role="alertdialog" aria-label={over.title}>
              {over.result === 'win' && Array.from({ length: 26 }, (_, i) => (
                <span key={i} aria-hidden className="confetti-piece" style={{ left: `${(i * 37) % 100}%`, background: ['#5d9248', '#c9a227', '#f3ecd9', '#a03d3d', '#38607f'][i % 5], animationDelay: `${(i % 9) * 0.14}s` }} />
              ))}
              <PixelIcon name={over.result === 'win' ? 'trophy' : over.result === 'loss' ? 'heart' : 'shield'} className="bob mx-auto mb-1 h-14 w-14" />
              <p className="text-[34px] font-extrabold leading-none tracking-tight">{over.title}</p>
              <p className="text-[15px] font-semibold text-[var(--muted)]">{over.detail} · {history.length} moves{' · saved to your local stats'}</p>
              <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                <button onClick={() => newGame()} className="px-btn px-green flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Play again</button>
                <button onClick={() => { sessionStorage.setItem('gambitra_review_pgn', gameRef.current.pgn()); location.href = '/analysis?tab=review' }} className="px-btn px-blue flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Analyze game</button>
                <Link to="/" className="px-btn px-soft flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Home</Link>
              </div>
            </div>
          )}
        </div>
        <VsPlate color={orientation} caps={capByBottom} adv={diff} />
        <div className="flex items-center gap-2.5 px-0.5" aria-label="Position evaluation" title="Built-in engine evaluation (white share)">
          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[var(--muted)]">White</span>
          <div className="eval-strip flex-1"><div className="eval-strip-fill" style={{ width: `${Math.max(3, Math.min(97, 50 + 50 * (2 / (1 + Math.exp(-evaluate(game) / 350)) - 1)))}%` }} /></div>
          <span className="text-[12px] font-extrabold tabular-nums text-[var(--muted)]">{(evaluate(game) / 100).toFixed(1)}</span>
          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Black</span>
        </div>
        <p className="px-1 text-center text-[14.5px] font-bold leading-snug" role="status">{status}</p>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {[
            { label: hintBusy ? '…' : 'Hint', Icon: Lightbulb, fn: showHint, dis: !!over || hintBusy, cls: 'px-orange' },
            { label: 'Analyze', Icon: Microscope, fn: () => { sessionStorage.setItem('gambitra_analysis_fen', gameRef.current.fen()); location.href = '/analysis' }, cls: 'px-blue' },
            { label: 'Takeback', Icon: Undo2, fn: undo, dis: !history.length, cls: 'px-soft' },
            { label: 'Draw', Icon: Handshake, fn: offerDraw, dis: !!over, cls: 'px-soft' },
            { label: 'Resign', Icon: Flag, fn: resign, dis: !!over, cls: 'px-red' },
          ].map(({ label, Icon, fn, dis, cls }) => (
            <button key={label} onClick={fn} disabled={dis} className={`px-btn ${cls} flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] disabled:opacity-40 sm:flex-row sm:gap-1.5 sm:text-[13px]`}>
              <Icon size={17} />{label}
            </button>
          ))}
        </div>
      </div>

      <aside className="flex flex-col gap-3 sm:gap-4">
        <div>
          <button onClick={() => setStage('lobby')} className="mb-1 inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]"><ChevronLeft size={15} />Back to lobby</button>
          <Eyebrow>{mode === 'ai' ? `Vs Computer · ${LEVELS[level].label}` : 'Vs Friend · Local'}</Eyebrow>
          <h1 className="mt-1 text-[30px] font-extrabold leading-none tracking-tight">Match controls</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Built-in engine with opening book + deep search. Stockfish powers Hint + Analysis.</p>
        </div>
        <section className="px-panel p-4 sm:p-5">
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
            <Button variant="blue" onClick={undo} disabled={!history.length}><Undo2 size={16} />Takeback</Button>
            <Button variant="orange" onClick={offerDraw} disabled={!!over}><Handshake size={16} />Offer draw</Button>
            <Button variant="danger" onClick={resign} disabled={!!over}><Flag size={16} />Resign</Button>
          </div>
          <button onClick={() => { setPlayerColor(playerColor === 'w' ? 'b' : 'w'); newGame({ playerColor: playerColor === 'w' ? 'b' : 'w' }) }}
            className="px-btn px-dark mt-3 flex min-h-12 w-full items-center justify-center gap-2 py-2.5 text-[13px]">
            <RotateCcw size={14} />Flip sides &amp; restart</button>
        </section>
        <section className="px-panel flex min-h-40 flex-1 gap-2 p-2.5">
          <div className="flex flex-col gap-2">
            <button aria-label="Toggle music" aria-pressed={musicOn} onClick={()=>setMusicOn(m=>!m)}
              className={`px-btn px-soft flex h-12 w-12 items-center justify-center ${musicOn?'':'opacity-60 saturate-50'}`}><Music size={22}/></button>
            <button aria-label="Toggle sound effects" aria-pressed={soundOn} onClick={()=>{const n=!soundOn;setSoundOn(n);localStorage.setItem('gambitra_sound',n?'1':'0');if(n)sfx.select()}}
              className={`px-btn px-soft flex h-12 w-12 items-center justify-center ${soundOn?'':'opacity-60 saturate-50'}`}>{soundOn?<Volume2 size={22}/>:<VolumeX size={22}/>}</button>
            <button aria-label="Back to lobby" onClick={()=>setStage('lobby')}
              className="px-btn px-red flex h-12 w-12 items-center justify-center"><DoorOpen size={22}/></button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Move log{history.length>0&&` · ${Math.ceil(history.length/2)}`}</p>
              <button onClick={()=>{navigator.clipboard?.writeText(gameRef.current.pgn()||'');setStatus('PGN copied to clipboard.')}}
                disabled={!history.length} className="px-chip px-soft flex min-h-11 items-center gap-1 px-3 py-1 text-[12px] disabled:opacity-40"><Copy size={13}/>PGN</button>
            </div>
            {history.length===0 ? <p className="text-[14.5px] font-semibold text-[var(--muted)]">No moves yet. e4 is a classic for a reason.</p> : (
              <div ref={histRef} className="max-h-64 overflow-y-auto pr-1 sm:max-h-72">
                <div className="grid grid-cols-[34px_1fr_1fr] items-center gap-x-1 px-2 pb-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[var(--muted)]">
                  <span>#</span><span>White</span><span>Black</span>
                </div>
                {pairs.map(([w, b], pi) => (
                  <div key={pi} className={`grid grid-cols-[34px_1fr_1fr] items-stretch gap-x-1 rounded-[10px] px-1 py-0.5 ${pi % 2 ? 'bg-black/[0.04] dark:bg-white/[0.04]' : ''}`}>
                    <span className="flex items-center px-1 text-[13px] font-extrabold tabular-nums text-[var(--muted)]">{pi + 1}</span>
                    {[w, b].map((m, mi) => {
                      const i = pi * 2 + mi
                      if (!m) return <span key={mi} />
                      const current = (viewPly ?? history.length) === i + 1
                      return (
                        <button key={mi} onClick={() => setViewPly(viewPly === i + 1 ? null : i + 1)} aria-pressed={viewPly === i + 1}
                          title={`${m.from}→${m.to}`}
                          className={`flex min-h-11 items-center gap-1.5 rounded-[9px] px-2 text-left transition ${current ? 'bg-[#c9a227] text-[#241a05]' : 'hover:bg-[var(--surface2)]'}`}>
                          <Piece color={m.color} type={m.piece} className="h-6 w-6 shrink-0" />
                          <span className="text-[15.5px] font-extrabold tracking-tight">{m.san}</span>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </aside>
    </div>
  )
}
