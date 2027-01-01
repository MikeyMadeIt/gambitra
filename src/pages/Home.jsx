import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { motion } from 'motion/react'
import { Bot, Puzzle, BookOpen, Swords, Lightbulb, ArrowRight, LineChart, GraduationCap, Users } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import GithubIcon from '../components/GithubIcon.jsx'
import { Button, Eyebrow } from '../components/ui.jsx'
import { GITHUB_URL } from '../lib/prefs.js'
import { dailyPuzzle, loadStore, saveStore } from '../lib/store.js'

const HERO_FEN = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4' // Italian Game

export default function Home() {
  const store = useMemo(loadStore, [])
  const puzzle = useMemo(dailyPuzzle, [])
  const [pFen, setPFen] = useState(puzzle.fen)
  const [pState, setPState] = useState(() => store.puzzle?.[puzzle.date] ? 'solved' : 'open')
  const [showHint, setShowHint] = useState(false)
  const pGame = useMemo(() => new Chess(pFen), [pFen])
  const heroGame = useMemo(() => new Chess(HERO_FEN), [])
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
    } else {
      setPState('wrong')
      setTimeout(() => { setPFen(puzzle.fen); setPState('open') }, 1100)
    }
  }
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-10 lg:pb-16 lg:pt-14">
      {/* Hero: words left, the actual board right */}
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,460px)]">
        <div>
          <Eyebrow>Gambitra · The Chess Hall</Eyebrow>
          <h1 className="mt-3 text-6xl font-black sm:text-7xl">Think beyond<br />the move.</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--muted)]">
            Play, learn, practice, and analyze chess in one hall — built to teach you <strong className="text-[var(--ink)]">why</strong> a move is good, not just which move to play.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link to="/play"><Button size="lg"><Swords size={18} />Play a game</Button></Link>
            <a href="#daily"><Button size="lg" variant="soft"><Puzzle size={18} />Daily puzzle</Button></a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer"><Button size="lg" variant="ghost"><GithubIcon size={18} />GitHub</Button></a>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {[
              [`${store.stats.w}–${store.stats.l}–${store.stats.d}`, total ? `W–L–D · ${winRate}% win rate` : 'W–L–D vs engine'],
              [`${solvedCount}`, 'daily puzzles solved'],
              [`${total}`, 'games on this device'],
            ].map(([big, small]) => (
              <div key={small}>
                <dt className="sr-only">{small}</dt>
                <dd className="text-3xl font-black leading-none tabular-nums">{big}</dd>
                <dd className="mt-1 text-[13px] font-semibold text-[var(--muted)]">{small}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-[460px]">
          <Board game={heroGame} orientation="w" interactive={false} sizeClass="w-full" />
          <p className="mt-3 flex items-center justify-between text-[13px] font-semibold text-[var(--muted)]">
            <span>Italian Game · White to move</span>
            <span className="font-mono text-xs">e4 e5 Nf3 Nc6 Bc4 Bc5</span>
          </p>
        </div>
      </motion.header>

      {/* Daily puzzle + ways in */}
      <section id="daily" className="mt-16 grid gap-12 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <Eyebrow>Daily puzzle</Eyebrow>
              <h2 className="mt-1 text-3xl font-black">{puzzle.theme}</h2>
              <p className="mt-0.5 text-sm font-medium text-[var(--muted)]">{new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move · mate in one</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${pState === 'solved' ? 'bg-emerald-700 text-white' : pState === 'wrong' ? 'bg-[#b23a2e] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>
              {pState === 'solved' ? 'Solved ✓' : pState === 'wrong' ? 'Not mate — reset' : 'Unsolved'}
            </span>
          </div>
          <Board game={pGame} orientation={new Chess(puzzle.fen).turn()} onMove={puzzleMove} interactive={pState !== 'solved'} sizeClass="w-full max-w-[480px]" />
          <button onClick={() => setShowHint(h => !h)} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent)]">
            <Lightbulb size={16} />{showHint ? 'Hide hint' : 'Show hint'}
          </button>
          {showHint && <p className="mt-1 text-sm text-[var(--muted)]">{puzzle.hint}</p>}
        </div>

        <div>
          <Eyebrow>Ways in</Eyebrow>
          <h2 className="mt-1 text-3xl font-black">Pick your table.</h2>
          <div className="mt-2 divide-y divide-[var(--line)]">
            {[
              ['/play', Bot, 'Play vs Engine', 'Casual, Club, or Master — clock optional'],
              ['/play', Users, 'Local 2-player', 'Pass-and-play duel on one board'],
              ['/analysis', LineChart, 'Analysis Studio', 'Stockfish eval + blunder check · Phase 2'],
              ['/openings', BookOpen, 'Opening Explorer', 'Italian to King’s Indian · Phase 3'],
              ['/academy', GraduationCap, 'Chess Academy', 'Fundamentals to endgames · Phase 5'],
            ].map(([to, Icon, title, sub]) => (
              <Link key={title} to={to} className="group flex items-center gap-3.5 py-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-[var(--accent)]"><Icon size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-tight">{title}</span>
                  <span className="block truncate text-[13px] font-medium text-[var(--muted)]">{sub}</span>
                </span>
                <ArrowRight size={17} className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
              </Link>
            ))}
          </div>

          <Eyebrow className="mt-10">Recent games</Eyebrow>
          {store.games.length === 0
            ? <p className="mt-2 text-sm font-medium text-[var(--muted)]">Nothing recorded yet. Your first game vs the engine will appear here, saved on this device.</p>
            : <table className="mt-2 w-full border-collapse text-sm">
                <thead><tr className="border-b border-[var(--line)] text-left text-[11px] font-extrabold uppercase tracking-widest text-[var(--muted)]">
                  <th className="py-2 pr-3">Result</th><th className="py-2 pr-3">Mode</th><th className="py-2 pr-3">Side</th><th className="py-2 pr-3">Ply</th><th className="py-2">Date</th>
                </tr></thead>
                <tbody>{store.games.slice(0, 5).map((g, i) => (
                  <tr key={i} className="border-b border-[var(--line)]/60">
                    <td className="py-2.5 pr-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${g.result === 'win' ? 'bg-emerald-700 text-white' : g.result === 'loss' ? 'bg-[#b23a2e] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>{g.result}</span></td>
                    <td className="py-2.5 pr-3 font-bold">{g.mode}</td>
                    <td className="py-2.5 pr-3 font-medium text-[var(--muted)]">{g.color}</td>
                    <td className="py-2.5 pr-3 font-mono">{g.moves}</td>
                    <td className="py-2.5 font-medium text-[var(--muted)]">{new Date(g.date).toLocaleDateString()}</td>
                  </tr>))}</tbody>
              </table>}
          <p className="mt-8 flex items-start gap-3 text-sm leading-relaxed text-[var(--muted)]">
            <Piece color="b" type="n" className="mt-0.5 h-8 w-8 shrink-0" />
            <span><strong className="text-[var(--ink)]">Recommended next:</strong> opening principles, then tactics. Academy lessons land in Phase 5 — until then, solve the daily puzzle, then play one Club game and watch where your pieces end up.</span>
          </p>
        </div>
      </section>
    </div>
  )
}
