import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Bot, Users, Flag, Handshake, RotateCcw, Undo2, RefreshCw, Crown, Copy, Globe, Swords, ChevronLeft, Timer, Lock, Music, Volume2, VolumeX, DoorOpen } from 'lucide-react'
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
  const { view, setView, profile, openAuth, settings } = usePrefs()
  const [params] = useSearchParams()
  const [stage, setStage] = useState('lobby') // lobby | game
  const [lobbyMode, setLobbyMode] = useState(() => ['ai','local','online'].includes(params.get('mode')) ? params.get('mode') : 'ai')
  const [fen, setFen] = useState(() => new Chess().fen())
  const [mode, setMode] = useState('ai')           // ai | local
  const [playerColor, setPlayerColor] = useState(settings.color === 'b' ? 'b' : 'w')
  const [viewPly, setViewPly] = useState(null)
  const recordedRef = useRef(false)
  const [level, setLevel] = useState(settings.level || 'club')
  const [minutes, setMinutes] = useState(settings.minutes ?? 10)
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
  const gameRef = useRef(new Chess())
  const histRef = useRef(null)
  const game = useMemo(() => { const g = new Chess(); try { g.load(fen) } catch {} return g }, [fen])
  // keep a full-history game for SAN list
  const [history, setHistory] = useState([])
  useEffect(() => { const el = histRef.current; if (el) el.scrollTop = el.scrollHeight }, [history.length])
  const sync = useCallback(() => { setFen(gameRef.current.fen()); setHistory(gameRef.current.history({verbose:true})) }, [])

  const finish = useCallback((title, detail, result) => {
    setOver({ title, detail, result }); setStatus(detail)
    // Counted only with a profile; guest games stay uncounted.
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
    sync()
    if (g.isCheckmate()) play('win'); else if (g.inCheck()) play('check'); else if (mv.promotion) play('promote'); else if (mv.flags?.includes('k') || mv.flags?.includes('q')) play('castle'); else if (mv.captured) play('capture'); else play('move')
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
    gameRef.current = new Chess()
    recordedRef.current = false; setViewPly(null)
    setOver(null); setPromo(null); setClocks({ w: mins * 60, b: mins * 60 }); play('start')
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
    setOver(null); recordedRef.current = false; sync()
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


  const eloOf = (color) => mode==='ai' ? (color===playerColor ? (profile?'—':'GUEST') : ({casual:'~400',club:'~900',master:'~1600'}[level]||'—')) : '—'
  const nameOf = (color) => mode==='ai' ? (color===playerColor ? (profile?.name||'YOU') : 'GAMBITRA CPU') : (color==='w'?'WHITE':'BLACK')
  const VsPlate = ({ color, caps, adv, flip }) => {
    const active = game.turn()===color && !over
    const low = minutes && clocks[color] < 30
    return (
      <div className={`vs-plate flex min-w-0 flex-1 items-center gap-1.5 p-1.5 min-[420px]:gap-2 ${flip?'flex-row-reverse text-right':''} ${active?'outline outline-2 outline-[var(--gold)]':''}`}>
        <span className="shrink-0 border-[3px] border-[#171008] bg-[#2f6db3]"><PixelAvatar variant={mode==='ai'&&color!==playerColor?'engine':profile?'hero':'guest'} className="block h-10 w-10 min-[420px]:h-12 min-[420px]:w-12 sm:h-14 sm:w-14" /></span>
        <span className="min-w-0 flex-1">
          <span className={`flex items-center gap-1.5 truncate text-[13px] font-bold uppercase min-[420px]:text-[15px] leading-tight ${flip?'flex-row-reverse':''}`}>
            <Piece color={color} type="k" className="h-5 w-5 shrink-0" />{nameOf(color)}
            {thinking && color!==playerColor && mode==='ai' && <span className="flex gap-0.5">{[0,1,2].map(i=><span key={i} className="think-dot h-1.5 w-1.5 bg-[#e8b93e]" style={{animationDelay:`${i*.18}s`}}/>)}</span>}
          </span>
          <span className="block font-mono text-base leading-none min-[420px]:text-lg"><span className="text-[#e8b93e]">ELO</span> {eloOf(color)}{adv>0&&<span className="text-[#a3d635]"> +{adv}</span>}</span>
          <span className={`mt-0.5 flex h-5 items-center overflow-hidden ${flip?'flex-row-reverse':''}`}>
            <span className="flex -space-x-1.5">{caps.map((t,i)=><Piece key={i} color={color==='w'?'b':'w'} type={t} className="h-5 w-5 shrink-0"/>)}</span>
          </span>
        </span>
        <span className={`shrink-0 border-[3px] border-[#171008] px-1.5 py-1 font-mono text-xl leading-none min-[420px]:px-2 min-[420px]:text-2xl tabular-nums ${low&&active?'clock-low bg-[#d93a2b] text-white':active?'bg-[#e8b93e] text-[#2b1d05]':'bg-[#241a10] text-[#c9b183]'}`}>{minutes?fmt(clocks[color]):'∞'}</span>
      </div>
    )
  }
  const turnText = over ? over.title.toUpperCase() : thinking ? 'CPU THINKING…' : mode==='ai' ? (game.turn()===playerColor?'YOUR TURN':'CPU TURN') : (game.turn()==='w'?'WHITE TO MOVE':'BLACK TO MOVE')


  if (stage === 'lobby') {
    const MODES = [
      { id: 'ai', Icon: Bot, piece: ['b','k'], title: 'Vs Computer', sub: 'Three engine personalities. No waiting, instant rematch.', cls: 'px-green', tag: 'GO' },
      { id: 'online', Icon: Globe, piece: ['w','q'], title: 'Play Online', sub: 'Real opponents, ratings, matchmaking — needs an account.', cls: 'px-blue', tag: 'P7' },
      { id: 'local', Icon: Users, piece: ['b','n'], title: 'Vs Friend', sub: 'Pass-and-play duel on this device.', cls: 'px-orange', tag: '2P' },
    ]
    return (
      <div className="mx-auto w-full max-w-[1100px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
        <Eyebrow>Play chess</Eyebrow>
        <h1 className="font-castle mt-1 text-[54px] leading-[0.82] sm:text-[84px]">Choose Your Battle</h1>
        <p className="mt-2 max-w-lg text-[15px] font-medium text-[var(--muted)]">Pick a mode, set the terms, then the board appears — like a real game lobby.</p>
        <div className="mt-5 grid gap-2.5 sm:mt-7 sm:gap-3 md:grid-cols-3" role="group" aria-label="Game mode">
          {MODES.map(({ id, Icon, piece, title, sub, cls, tag }, i) => (
            <motion.button key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.4 }}
              onClick={() => setLobbyMode(id)} aria-pressed={lobbyMode === id}
              className={`px-bar ${cls} group relative overflow-hidden p-4 text-left sm:p-5 transition hover:-translate-y-1 ${lobbyMode === id ? 'outline outline-2 outline-[var(--accent)]' : 'opacity-85 saturate-[.8]'}`}>
              <span className="relative flex items-start justify-between">
                <Piece color={piece[0]} type={piece[1]} className="h-12 w-12 drop-shadow sm:h-16 sm:w-16-[3px_3px_0_rgba(0,0,0,.35)] transition group-hover:-translate-y-1" />
                <span className="px-badge px-2.5 py-1 text-[20px] leading-none text-[#ffe08a]">{tag}</span>
              </span>
              <span className="font-pixel relative mt-3 block text-[18px] uppercase [text-shadow:2px_2px_0_rgba(0,0,0,.3)]">{title}</span>
              <span className="relative mt-1 block text-[14.5px] font-semibold leading-snug text-white/85">{sub}</span>
              {id === 'online' && <span className="relative mt-2 flex items-center gap-1 font-pixel text-[12px] uppercase"><Lock size={12} />Account required</span>}
            </motion.button>
          ))}
        </div>
        <motion.section key={lobbyMode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
          className="px-panel mt-4 p-4 sm:p-6">
          {lobbyMode === 'online' ? (
            <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="font-castle text-5xl leading-[0.9]">{profile ? `Almost there, ${profile.name}.` : 'Online needs an account.'}</h2>
                <p className="mt-1.5 max-w-md text-sm font-medium leading-relaxed text-[var(--muted)]">
                  Matchmaking, ratings and cloud games arrive in <strong className="text-[var(--ink)]">Phase 7</strong> with Supabase accounts.
                  {profile ? ' Your guest profile is saved on this device — it becomes your arena name when accounts open.' : ' Create a guest profile now so your name is ready on day one.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-extrabold">
                  {['Bullet 1+0', 'Blitz 3+2', 'Rapid 10+0', 'Rated ladder'].map(t => <span key={t} className="px-chip px-soft px-3 py-1.5">{t} · soon</span>)}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                {!profile && <Button size="lg" onClick={() => openAuth('signup')}>Sign Up Free</Button>}
                <Button size="lg" variant="soft" onClick={() => setLobbyMode('ai')}><Bot size={18} />Play Vs Computer instead</Button>
              </div>
            </div>
          ) : (
            <div className="grid min-w-0 gap-5 lg:grid-cols-[1fr_320px] lg:gap-6">
              <div className="min-w-0">
                {lobbyMode === 'ai' && <>
                  <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Choose your opponent</p>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5" role="group" aria-label="Difficulty">
                    {Object.entries(LEVELS).map(([k, v], i) => (
                      <button key={k} onClick={() => setLevel(k)} aria-pressed={level === k}
                        className={`px-bar ${['px-blue','px-orange','px-red'][i]} p-2.5 text-left transition hover:-translate-y-0.5 min-[420px]:p-3.5 ${level === k ? 'outline outline-2 outline-[var(--accent)]' : 'opacity-85 saturate-[.8]'}`}>
                        <Piece color="b" type={['p','n','q'][i]} className="h-10 w-10 drop-shadow min-[420px]:h-14 min-[420px]:w-14-[3px_3px_0_rgba(0,0,0,.35)]" />
                        <span className="font-pixel mt-1.5 block text-[13px] uppercase leading-tight min-[420px]:text-[15px]">{v.label}</span>
                        <span className="hidden text-[13px] font-semibold leading-snug text-white/85 min-[420px]:block">{v.note}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mb-2.5 mt-6 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Play as</p>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5" role="group" aria-label="Play as">
                    {[['w','White'],['random','Random'],['b','Black']].map(([c, label]) => (
                      <button key={c} onClick={() => setPlayerColor(c === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : c)} aria-pressed={c !== 'random' && playerColor === c}
                        className={`flex min-h-12 items-center justify-center gap-1.5 py-3 font-pixel text-[12px] uppercase min-[420px]:gap-2 min-[420px]:text-[14px] transition ${c !== 'random' && playerColor === c ? 'px-chip px-gold' : 'px-chip px-soft'}`}>
                        {c === 'random' ? <><Piece color="w" type="k" className="h-7 w-7" /><Piece color="b" type="k" className="-ml-4 h-7 w-7" /></> : <Piece color={c} type="k" className="h-7 w-7" />}{label}
                      </button>
                    ))}
                  </div>
                </>}
                {lobbyMode === 'local' && <>
                  <h2 className="font-castle text-5xl leading-[0.9]">Two players, one board.</h2>
                  <p className="mt-1.5 max-w-md text-sm font-medium leading-relaxed text-[var(--muted)]">White sits at the bottom. Pass the device after every move — trash talk encouraged, takebacks negotiable.</p>
                  <div className="mt-4 flex items-end gap-2"><Piece color="w" type="k" className="h-16 w-16" /><Piece color="b" type="q" className="h-20 w-20" /><Piece color="w" type="n" className="h-14 w-14" /></div>
                </>}
                <p className="mb-2.5 mt-6 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]"><Timer size={13} />Time control</p>
                <div className="chip-row" role="group" aria-label="Clock">
                  {[[0,'Unlimited'],[1,'Bullet · 1m'],[3,'Blitz · 3m'],[5,'Blitz · 5m'],[10,'Rapid · 10m']].map(([m, label]) => (
                    <button key={m} onClick={() => setMinutes(m)} aria-pressed={minutes === m}
                      className={`px-chip px-4 py-2.5 text-[13px] transition ${minutes === m ? 'px-gold' : 'px-soft'}`}>{label}</button>
                  ))}
                </div>
              </div>
              <div className="px-panel flex min-w-0 flex-col justify-end gap-3 p-4 sm:p-5">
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
          Opponent is the built-in Gambitra Engine. Real Stockfish lives in Analysis Studio. <Link to="/#daily" className="inline-flex min-h-11 items-center font-extrabold text-[var(--accent)]">Or solve today’s puzzle →</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-6 px-3 pb-28 pt-4 sm:px-5 sm:pt-5 lg:gap-8 lg:grid-cols-[minmax(0,660px)_minmax(0,1fr)] lg:pb-12">
      <div className="flex min-w-0 flex-col gap-2">
        <VsPlate color={topColor} caps={capByTop} adv={-diff} />
        <p className="turn-banner py-1 text-center text-lg sm:text-2xl" role="status">{turnText}</p>
        <div className="relative">
          <Board game={viewGame} orientation={orientation} onMove={onBoardMove} interactive={!over && viewPly == null} />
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
                <span key={i} aria-hidden className="confetti-piece" style={{ left: `${(i * 37) % 100}%`, background: ['#69b93e', '#e8b93e', '#2f9fd8', '#e5484d', '#f59e1b'][i % 5], animationDelay: `${(i % 9) * 0.14}s` }} />
              ))}
              <PixelIcon name={over.result === 'win' ? 'trophy' : over.result === 'loss' ? 'heart' : 'shield'} className="bob mx-auto mb-1 h-14 w-14" />
              <p className="font-castle text-5xl leading-[0.9]">{over.title}</p>
              <p className="text-[15px] font-semibold text-[var(--muted)]">{over.detail} · {history.length} moves{profile ? ' · counted in your stats' : ' · guest game, uncounted'}</p>
              <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                <button onClick={() => newGame()} className="px-btn px-green flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Play again</button>
                <button onClick={() => { sessionStorage.setItem('gambitra_review_pgn', gameRef.current.pgn()); location.href = '/review' }} className="px-btn px-blue flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Analyze game</button>
                <Link to="/" className="px-btn px-orange flex min-h-12 items-center justify-center px-4 py-3 text-[14px]">Home</Link>
              </div>
            </div>
          )}
        </div>
        <VsPlate color={orientation} caps={capByBottom} adv={diff} />
        <p className="px-panel px-3 py-2 text-center text-[15px] font-bold" role="status">{status}</p>
      </div>

      <aside className="flex flex-col gap-3 sm:gap-4">
        <div>
          <button onClick={() => setStage('lobby')} className="mb-1 inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]"><ChevronLeft size={15} />Back to lobby</button>
          <Eyebrow>{mode === 'ai' ? `Vs Computer · ${LEVELS[level].label}` : 'Vs Friend · Local'}</Eyebrow>
          <h1 className="font-castle mt-1 text-5xl leading-[0.9]">The Board Is Set</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Opponent is the built-in Gambitra Engine. Real Stockfish lives in Analysis Studio.</p>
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
            <Button variant="blue" onClick={undo} disabled={!history.length}><Undo2 size={16} />Undo</Button>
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
              className={`px-btn px-orange flex h-12 w-12 items-center justify-center ${musicOn?'':'opacity-60 saturate-50'}`}><Music size={22}/></button>
            <button aria-label="Toggle sound effects" aria-pressed={soundOn} onClick={()=>{const n=!soundOn;setSoundOn(n);localStorage.setItem('gambitra_sound',n?'1':'0');if(n)sfx.select()}}
              className={`px-btn px-orange flex h-12 w-12 items-center justify-center ${soundOn?'':'opacity-60 saturate-50'}`}>{soundOn?<Volume2 size={22}/>:<VolumeX size={22}/>}</button>
            <button aria-label="Back to lobby" onClick={()=>setStage('lobby')}
              className="px-btn px-red flex h-12 w-12 items-center justify-center"><DoorOpen size={22}/></button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="font-display text-[10px]">MOVE LOG{history.length>0&&` · ${Math.ceil(history.length/2)}`}</p>
              <button onClick={()=>{navigator.clipboard?.writeText(gameRef.current.pgn()||'');setStatus('PGN copied to clipboard.')}}
                disabled={!history.length} className="px-chip px-blue flex min-h-11 items-center gap-1 px-3 py-1 text-[12px] disabled:opacity-40"><Copy size={13}/>PGN</button>
            </div>
            {history.length===0 ? <p className="text-[15px] font-semibold text-[var(--muted)]">No moves yet. e4 is a classic for a reason.</p> : (
              <div ref={histRef} className="max-h-64 space-y-2 overflow-y-auto pr-1 sm:max-h-72">
                {history.map((m,i)=>(
                  <button key={i} onClick={() => setViewPly(viewPly === i + 1 ? null : i + 1)} aria-pressed={viewPly === i + 1} className={`move-row flex min-h-11 w-full items-center gap-2 px-3 py-1.5 font-mono text-[20px] sm:text-[22px] leading-none text-white ${i%2===0?'bg-[#35618f]':'bg-[#a03d3d]'} ${(viewPly ?? history.length)===i+1?'outline outline-2 outline-[var(--accent)]':''}`}>
                    <span className="text-[#ffe08a]">{Math.floor(i/2)+1}</span>
                    <Piece color={m.color} type={m.piece} className="h-7 w-7 shrink-0"/>
                    <span>{m.from}→{m.to}{m.captured?' ×':''}{m.san.includes('+')?' +':''}{m.san.includes('#')?' #':''}</span>
                    <span className="ml-auto text-[18px] opacity-80">{m.san}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </aside>
    </div>
  )
}
