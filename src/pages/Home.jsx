import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { motion } from 'motion/react'
import { Bot, Puzzle, BookOpen, Swords, Lightbulb, ArrowRight, LineChart, GraduationCap, Users, Globe, Flame, Lock } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { Button, Eyebrow } from '../components/ui.jsx'
import { usePrefs } from '../lib/prefs.js'
import { dailyPuzzle } from '../lib/store.js'

// Marquee: a shuffled parade of black/white pieces (seeded so it is stable per load)
const MARQUEE = ['wq','bn','wr','bp','wk','bb','wn','bq','wp','br','wb','bk','wn','bp','wq','bn','wr','bb','wp','bk','wb','bq','wk','br']
export default function Home() {
  const { openAuth, profile } = usePrefs()
  const puzzle = useMemo(dailyPuzzle, [])
  const [pFen, setPFen] = useState(puzzle.fen)
  const [pState, setPState] = useState('open')
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const pGame = useMemo(() => new Chess(pFen), [pFen])
  function puzzleMove(m) {
    if (pState === 'solved') return
    const g = new Chess(pFen)
    try { g.move({ ...m, promotion: m.promotion || 'q' }) } catch { return }
    setAttempts(a => a + 1)
    setPFen(g.fen())
    if (g.isCheckmate()) setPState('solved') // guest solve uncounted: streaks/stats need an account
    else { setPState('wrong'); setTimeout(() => { setPFen(puzzle.fen); setPState('open') }, 1100) }
  }
  const modes = [
    { to: '/play?mode=ai', Icon: Bot, piece: ['b', 'k'], title: 'Vs Computer', sub: 'Casual, Club, or Master engine', tag: 'Play now' },
    { to: '/play?mode=online', Icon: Globe, piece: ['w', 'q'], title: 'Play Online', sub: profile ? 'Accounts + matchmaking in Phase 7' : 'Needs an account — Phase 7', tag: 'Soon' },
    { to: '/play?mode=local', Icon: Users, piece: ['b', 'n'], title: 'Vs Friend', sub: 'Pass-and-play on one board', tag: 'Play now' },
    { to: '#daily', Icon: Puzzle, piece: ['w', 'r'], title: 'Daily Puzzle', sub: `${puzzle.theme} · mate in one`, tag: pState === 'solved' ? 'Solved' : 'Today' },
  ]
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-28 pt-5 sm:px-5 lg:pb-16 lg:pt-8">
      {/* Hero — open arena, no card. Polished line-art pieces over a fading checker field. */}
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative pb-4 pt-6 [overflow-x:clip] sm:pt-10 lg:pb-8 lg:pt-14">
        {/* background art: checker field fading out + contour rings */}
        <div aria-hidden className="pointer-events-none absolute -inset-x-4 -top-16 bottom-0 sm:-inset-x-10"
          style={{ backgroundImage: 'repeating-conic-gradient(color-mix(in srgb, var(--ink) 7%, transparent) 0% 25%, transparent 0% 50%)', backgroundSize: '64px 64px', maskImage: 'radial-gradient(760px 460px at 80% 34%, black, transparent 70%)', WebkitMaskImage: 'radial-gradient(760px 460px at 80% 34%, black, transparent 70%)' }} />
        <div aria-hidden className="pointer-events-none absolute -right-16 top-0 h-[420px] w-[420px] rounded-full opacity-70"
          style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 22%, transparent), transparent 65%)' }} />
        <svg aria-hidden viewBox="0 0 520 520" className="ring-spin pointer-events-none absolute -right-28 -top-20 hidden h-[480px] w-[480px] md:block" fill="none">
          <circle cx="260" cy="260" r="248" stroke="var(--accent)" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 10" />
          <circle cx="260" cy="260" r="196" stroke="var(--ink)" strokeOpacity=".14" strokeWidth="1.5" />
          <circle cx="260" cy="260" r="140" stroke="var(--accent)" strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="40 14" />
        </svg>
        {/* line-art knight: hand-drawn contour strokes, no fill card */}
        <svg aria-hidden viewBox="0 0 200 240" className="floaty pointer-events-none absolute right-[3%] top-2 hidden h-[340px] lg:block" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M58 228h96M70 228v-18c0-26 8-44 24-62l-30 4c-6 1-11-5-9-11l4-13c1-4 5-7 9-8l34-9c3-12 11-22 24-28l8-14c2-3 7-2 8 2l3 16c14 4 24 14 29 29 4 12 2 24-4 34l-14 24c-4 7-4 14-3 22l4 24" strokeOpacity=".9"/>
          <path d="M96 164c10-14 24-24 40-29M104 96l34-12M124 66c-2 12-8 22-18 30" strokeOpacity=".45"/>
          <circle cx="132" cy="76" r="3.5" fill="var(--accent)" stroke="none"/>
          <path d="M44 228h124" strokeOpacity=".35"/>
        </svg>
        <div aria-hidden className="pointer-events-none absolute right-[16%] top-[52%] hidden items-end md:flex">
          <Piece color="w" type="q" className="floaty h-44 w-44 drop-shadow-[0_22px_24px_rgba(0,0,0,.35)]" />
          <Piece color="b" type="r" className="floaty -ml-6 h-28 w-28" style={{ '--rot': '5deg', animationDelay: '.9s' }} />
        </div>
        <Piece color="w" type="q" className="floaty pointer-events-none absolute -right-2 top-14 h-24 w-24 opacity-40 md:hidden" />
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)] ring-1 ring-[var(--line)]">
            <Flame size={13} /> The chess arena{profile ? ` · ${profile.name}` : ''}
          </p>
          <h1 className="mt-5 text-5xl font-black leading-[0.98] sm:text-6xl lg:text-7xl">Think beyond<br />the <span className="text-[var(--accent)]">move.</span></h1>
          <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-[var(--muted)]">
            Play, learn, practice, and analyze chess in one arena — built to teach you <strong className="text-[var(--ink)]">why</strong> a move is good, not just which move to play.
          </p>
          <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link to="/play" className="w-full sm:w-auto"><Button size="lg" className="w-full sm:min-w-44"><Swords size={19} />Play Chess</Button></Link>
            {profile
              ? <a href="#daily" className="w-full sm:w-auto"><Button size="lg" variant="soft" className="w-full sm:w-auto"><Puzzle size={18} />Daily puzzle</Button></a>
              : <Button size="lg" variant="soft" className="w-full sm:w-auto" onClick={() => openAuth('signup')}>Sign Up Free</Button>}
          </div>
          <p className="mt-4 flex max-w-md items-start gap-2 text-[13px] font-semibold leading-relaxed text-[var(--muted)]">
            <Lock size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" />
            Guest play is free and uncounted. Stats, saved games, and analysis unlock with an account — real accounts arrive in Phase 7.
          </p>
        </div>
        <div aria-hidden className="relative mt-12 overflow-hidden border-y border-[var(--line)] py-3"
          style={{ maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)' }}>
          <div className="ticker flex w-max items-center gap-10 pr-10">
            {[...MARQUEE, ...MARQUEE].map((pc, i) => (
              <Piece key={i} color={pc[0]} type={pc[1]} className={`${i % 3 === 0 ? 'h-12 w-12' : 'h-9 w-9'} shrink-0 ${i % 4 === 1 ? 'opacity-60' : 'opacity-95'}`} />
            ))}
          </div>
        </div>
      </motion.header>

      {/* Game modes */}
      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Game modes">
        {modes.map(({ to, Icon, piece, title, sub, tag }, i) => (
          <motion.div key={title} className="h-full" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.4 }}>
            {to.startsWith('#')
              ? <a href={to} className="group relative flex h-full flex-col rounded-2xl bg-[var(--surface)] p-5 ring-1 ring-[var(--line)] transition hover:-translate-y-1 hover:ring-[var(--accent)]/50">
                  <ModeCard Icon={Icon} piece={piece} title={title} sub={sub} tag={tag} /></a>
              : <Link to={to} className="group relative flex h-full flex-col rounded-2xl bg-[var(--surface)] p-5 ring-1 ring-[var(--line)] transition hover:-translate-y-1 hover:ring-[var(--accent)]/50">
                  <ModeCard Icon={Icon} piece={piece} title={title} sub={sub} tag={tag} /></Link>}
          </motion.div>
        ))}
      </section>

      {/* Daily puzzle + ways in */}
      <section id="daily" className="mt-14 grid scroll-mt-24 gap-12 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <Eyebrow>Daily puzzle</Eyebrow>
              <h2 className="mt-1 text-3xl font-black">{puzzle.theme}</h2>
              <p className="mt-0.5 text-sm font-semibold text-[var(--muted)]">{new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move · mate in one</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${pState === 'solved' ? 'bg-emerald-600 text-white' : pState === 'wrong' ? 'bg-[#d93a2b] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>
              {pState === 'solved' ? 'Solved ✓' : pState === 'wrong' ? 'Not mate — reset' : 'Unsolved'}
            </span>
          </div>
          <Board game={pGame} orientation={new Chess(puzzle.fen).turn()} onMove={puzzleMove} interactive={pState !== 'solved'} sizeClass="w-full max-w-[480px]" />
          <div className="mt-4 flex w-full max-w-[480px] flex-col gap-2.5 sm:flex-row">
            <button onClick={() => setShowHint(h => !h)} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface)] text-sm font-extrabold ring-1 ring-[var(--line)] transition hover:text-[var(--accent)]">
              <Lightbulb size={16} />{showHint ? 'Hide hint' : 'Show hint'}
            </button>
            <button onClick={() => { setPFen(puzzle.fen); setPState('open'); setAttempts(0); setShowHint(false) }} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface)] text-sm font-extrabold ring-1 ring-[var(--line)] transition hover:text-[var(--accent)]">
              Reset puzzle
            </button>
          </div>
          <p className="mt-2.5 text-[13px] font-semibold text-[var(--muted)]">
            {pState === 'solved' ? `Solved in ${attempts} ${attempts === 1 ? 'try' : 'tries'} — guest solves are not counted.` : attempts ? `${attempts} ${attempts === 1 ? 'try' : 'tries'} so far. One move mates.` : 'One move mates. Tap a piece to see its legal squares.'}
          </p>
          {showHint && <p className="mt-1.5 max-w-[480px] rounded-xl bg-[var(--surface)] px-4 py-3 text-sm font-medium ring-1 ring-[var(--line)]">{puzzle.hint}</p>}
        </div>
        <div>
          <Eyebrow>Study hall</Eyebrow>
          <h2 className="mt-1 text-3xl font-black">Get stronger, on purpose.</h2>
          <div className="mt-2 divide-y divide-[var(--line)]">
            {[
              ['/analysis', LineChart, 'Analysis Studio', 'Stockfish eval + blunder check · account required', 'P2'],
              ['/openings', BookOpen, 'Opening Explorer', 'Italian to King’s Indian, move by move', 'P3'],
              ['/puzzles', Puzzle, 'Tactical Puzzles', 'Forks, pins, mates, streaks', 'P4'],
              ['/academy', GraduationCap, 'Chess Academy', 'Fundamentals to endgames', 'P5'],
            ].map(([to, Icon, title, sub, phase]) => (
              <Link key={title} to={to} className="group -mx-3 flex items-center gap-3.5 rounded-xl px-3 py-3.5 transition hover:bg-[var(--surface)]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--accent)]"><Icon size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-extrabold leading-tight">{title}</span>
                  <span className="block truncate text-[13px] font-semibold text-[var(--muted)]">{sub}</span>
                </span>
                <span className="shrink-0 rounded-md bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[var(--muted)]">{phase}</span><ArrowRight size={17} className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
              </Link>
            ))}
          </div>
          <p className="mt-8 flex items-start gap-3 text-sm font-medium leading-relaxed text-[var(--muted)]">
            <Piece color="b" type="n" className="mt-0.5 h-8 w-8 shrink-0" />
            <span><strong className="text-[var(--ink)]">Recommended next:</strong> opening principles, then tactics. Academy lessons land in Phase 5 — until then, solve the daily puzzle, then play one Club game and watch where your pieces end up.</span>
          </p>
        </div>
      </section>
    </div>
  )
}
function ModeCard({ Icon, piece, title, sub, tag }) {
  return (<>
    <span className="flex items-start justify-between gap-2">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--accent)]"><Icon size={20} /></span>
      <Piece color={piece[0]} type={piece[1]} className="h-11 w-11 transition group-hover:-translate-y-0.5" />
    </span>
    <span className="mt-4 block text-lg font-black leading-tight">{title}</span>
    <span className="mt-1 block flex-1 text-[13px] font-semibold leading-snug text-[var(--muted)]">{sub}</span>
    <span className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3">
      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[var(--muted)]">{tag}</span>
      <span className="flex items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]">Enter<ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
    </span>
  </>)
}
