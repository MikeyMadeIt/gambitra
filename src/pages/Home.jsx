import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { motion } from 'motion/react'
import { Bot, Puzzle, BookOpen, Swords, Lightbulb, ArrowRight, LineChart, GraduationCap, Users, Globe, Trophy, Flame } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { Button, Eyebrow } from '../components/ui.jsx'
import { usePrefs } from '../lib/prefs.js'
import { dailyPuzzle, loadStore, saveStore } from '../lib/store.js'

const TICKER = ['e4', 'Nf3', 'Bc4', 'O-O', 'd4', 'c3', 'Bb3', 'Re1', 'h3', 'a4', 'Nbd2', 'Qe2', 'Rad1', 'Kh1', 'g4!?']
export default function Home() {
  const { openAuth, profile } = usePrefs()
  const store = useMemo(loadStore, [])
  const puzzle = useMemo(dailyPuzzle, [])
  const [pFen, setPFen] = useState(puzzle.fen)
  const [pState, setPState] = useState(() => store.puzzle?.[puzzle.date] ? 'solved' : 'open')
  const [showHint, setShowHint] = useState(false)
  const pGame = useMemo(() => new Chess(pFen), [pFen])
  const total = store.stats.w + store.stats.l + store.stats.d
  const winRate = total ? Math.round(store.stats.w / total * 100) : 0
  const solvedCount = Object.keys(store.puzzle || {}).length
  function puzzleMove(m) {
    if (pState === 'solved') return
    const g = new Chess(pFen)
    try { g.move({ ...m, promotion: m.promotion || 'q' }) } catch { return }
    setPFen(g.fen())
    if (g.isCheckmate()) {
      setPState('solved')
      const s = loadStore(); s.puzzle = { ...(s.puzzle || {}), [puzzle.date]: true }; saveStore(s)
    } else { setPState('wrong'); setTimeout(() => { setPFen(puzzle.fen); setPState('open') }, 1100) }
  }
  const modes = [
    { to: '/play?mode=ai', Icon: Bot, piece: ['b', 'k'], title: 'Vs Computer', sub: 'Casual, Club, or Master engine', tag: 'Play now' },
    { to: '/play?mode=online', Icon: Globe, piece: ['w', 'q'], title: 'Play Online', sub: profile ? 'Accounts + matchmaking in Phase 7' : 'Needs an account — Phase 7', tag: 'Soon' },
    { to: '/play?mode=local', Icon: Users, piece: ['b', 'n'], title: 'Vs Friend', sub: 'Pass-and-play on one board', tag: 'Play now' },
    { to: '#daily', Icon: Puzzle, piece: ['w', 'r'], title: 'Daily Puzzle', sub: `${puzzle.theme} · mate in one`, tag: pState === 'solved' ? 'Solved' : 'Today' },
  ]
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-28 pt-5 sm:px-5 lg:pb-16 lg:pt-8">
      {/* Animated arena hero — piece art, no plain board */}
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-[28px] px-6 py-10 text-[var(--rail-ink)] sm:px-10 lg:py-14"
        style={{ background: 'radial-gradient(720px 420px at 82% 8%, color-mix(in srgb, var(--accent) 26%, transparent), transparent 62%), radial-gradient(560px 380px at 8% 110%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 60%), var(--rail)' }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: 'repeating-conic-gradient(#fff 0% 25%, transparent 0% 50%)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(640px 420px at 78% 30%, black, transparent 72%)', WebkitMaskImage: 'radial-gradient(640px 420px at 78% 30%, black, transparent 72%)' }} />
        <div aria-hidden className="ring-spin pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] rounded-full border-2 border-dashed border-[var(--accent)]/30" />
        <div aria-hidden className="pointer-events-none absolute right-[5%] top-[44%] hidden -translate-y-1/2 items-end md:flex">
          <Piece color="w" type="r" className="floaty -mr-8 h-32 w-32 opacity-90" style={{ '--rot': '-6deg', animationDelay: '.6s' }} />
          <Piece color="w" type="q" className="floaty z-10 h-56 w-56 drop-shadow-[0_24px_28px_rgba(0,0,0,.5)]" />
          <Piece color="b" type="n" className="floaty -ml-10 h-40 w-40" style={{ '--rot': '7deg', animationDelay: '1.1s' }} />
        </div>
        <Piece color="w" type="q" className="floaty pointer-events-none absolute right-2 top-8 h-28 w-28 opacity-90 md:hidden" />
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)]">
            <Flame size={13} /> The chess arena{profile ? ` · ${profile.name}` : ''}
          </p>
          <h1 className="mt-4 text-5xl font-black leading-[0.98] sm:text-6xl lg:text-7xl">Think beyond<br />the <span className="text-[var(--accent)]">move.</span></h1>
          <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-[var(--rail-muted)]">
            Play, learn, practice, and analyze chess in one arena — built to teach you <strong className="text-[var(--rail-ink)]">why</strong> a move is good, not just which move to play.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/play"><Button size="lg" className="min-w-44"><Swords size={19} />Play Chess</Button></Link>
            {profile
              ? <a href="#daily"><Button size="lg" variant="soft"><Puzzle size={18} />Daily puzzle</Button></a>
              : <Button size="lg" variant="soft" onClick={() => openAuth('signup')}>Sign Up Free</Button>}
          </div>
          <dl className="mt-9 flex flex-wrap gap-x-9 gap-y-4">
            {[
              [`${store.stats.w}–${store.stats.l}–${store.stats.d}`, total ? `W–L–D · ${winRate}% win rate` : 'W–L–D vs engine'],
              [`${solvedCount}`, 'daily puzzles solved'],
              [`${total}`, 'games on this device'],
            ].map(([big, small]) => (
              <div key={small}><dt className="sr-only">{small}</dt>
                <dd className="text-[26px] font-black leading-none tabular-nums">{big}</dd>
                <dd className="mt-1 text-[12.5px] font-bold text-[var(--rail-muted)]">{small}</dd></div>
            ))}
          </dl>
        </div>
        <div aria-hidden className="relative mt-10 overflow-hidden border-t border-white/10 pt-4">
          <div className="ticker flex w-max gap-8 font-mono text-[13px] font-semibold text-[var(--rail-muted)]">
            {[...TICKER, ...TICKER].map((m, i) => <span key={i} className="flex items-center gap-8">{m}<span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" /></span>)}
          </div>
        </div>
      </motion.header>

      {/* Game modes */}
      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Game modes">
        {modes.map(({ to, Icon, piece, title, sub, tag }, i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.4 }}>
            {to.startsWith('#')
              ? <a href={to} className="group relative block overflow-hidden rounded-3xl bg-[var(--surface)] p-5 transition hover:-translate-y-1">
                  <ModeCard Icon={Icon} piece={piece} title={title} sub={sub} tag={tag} /></a>
              : <Link to={to} className="group relative block overflow-hidden rounded-3xl bg-[var(--surface)] p-5 transition hover:-translate-y-1">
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
          <button onClick={() => setShowHint(h => !h)} className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--accent)]">
            <Lightbulb size={16} />{showHint ? 'Hide hint' : 'Show hint'}
          </button>
          {showHint && <p className="mt-1 text-sm font-medium text-[var(--muted)]">{puzzle.hint}</p>}
        </div>
        <div>
          <Eyebrow>Study hall</Eyebrow>
          <h2 className="mt-1 text-3xl font-black">Get stronger, on purpose.</h2>
          <div className="mt-2 divide-y divide-[var(--line)]">
            {[
              ['/analysis', LineChart, 'Analysis Studio', 'Stockfish eval + blunder check · Phase 2'],
              ['/openings', BookOpen, 'Opening Explorer', 'Italian to King’s Indian · Phase 3'],
              ['/puzzles', Puzzle, 'Tactical Puzzles', 'Forks, pins, mates · Phase 4'],
              ['/academy', GraduationCap, 'Chess Academy', 'Fundamentals to endgames · Phase 5'],
            ].map(([to, Icon, title, sub]) => (
              <Link key={title} to={to} className="group flex items-center gap-3.5 py-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-[var(--accent)]"><Icon size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-extrabold leading-tight">{title}</span>
                  <span className="block truncate text-[13px] font-semibold text-[var(--muted)]">{sub}</span>
                </span>
                <ArrowRight size={17} className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
              </Link>
            ))}
          </div>
          <Eyebrow className="mt-10">Recent games</Eyebrow>
          {store.games.length === 0
            ? <p className="mt-2 flex items-start gap-3 text-sm font-semibold leading-relaxed text-[var(--muted)]"><Trophy size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />Nothing recorded yet. Your first game vs the computer will appear here, saved on this device.</p>
            : <table className="mt-2 w-full border-collapse text-sm">
                <thead><tr className="border-b border-[var(--line)] text-left text-[11px] font-extrabold uppercase tracking-widest text-[var(--muted)]">
                  <th className="py-2 pr-3">Result</th><th className="py-2 pr-3">Mode</th><th className="py-2 pr-3">Side</th><th className="py-2 pr-3">Ply</th><th className="py-2">Date</th>
                </tr></thead>
                <tbody>{store.games.slice(0, 5).map((g, i) => (
                  <tr key={i} className="border-b border-[var(--line)]/60">
                    <td className="py-2.5 pr-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${g.result === 'win' ? 'bg-emerald-600 text-white' : g.result === 'loss' ? 'bg-[#d93a2b] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>{g.result}</span></td>
                    <td className="py-2.5 pr-3 font-bold">{g.mode}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">{g.color}</td>
                    <td className="py-2.5 pr-3 font-mono">{g.moves}</td>
                    <td className="py-2.5 font-semibold text-[var(--muted)]">{new Date(g.date).toLocaleDateString()}</td>
                  </tr>))}</tbody>
              </table>}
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
    <Piece color={piece[0]} type={piece[1]} className="pointer-events-none absolute -bottom-5 -right-3 h-28 w-28 opacity-[0.14] transition group-hover:scale-110 group-hover:opacity-25" />
    <span className="relative flex items-center justify-between">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-ink)]"><Icon size={20} /></span>
      <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[var(--muted)]">{tag}</span>
    </span>
    <span className="relative mt-4 block text-lg font-black leading-tight">{title}</span>
    <span className="relative mt-1 block text-[13px] font-semibold leading-snug text-[var(--muted)]">{sub}</span>
    <span className="relative mt-3 flex items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]">Enter<ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
  </>)
}
