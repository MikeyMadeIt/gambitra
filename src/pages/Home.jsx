import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { motion } from 'motion/react'
import { Bot, Puzzle, BookOpen, Swords, Trophy, Flame, Lightbulb, ArrowRight, GraduationCap, LineChart } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import GithubIcon from '../components/GithubIcon.jsx'
import { GITHUB_URL } from '../lib/prefs.js'
import { dailyPuzzle, loadStore, saveStore } from '../lib/store.js'

export default function Home() {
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
    } else {
      setPState('wrong')
      setTimeout(() => { setPFen(puzzle.fen); setPState('open') }, 1100)
    }
  }
  const card = 'rounded-md border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_10px_30px_rgba(0,0,0,.08)]'
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 lg:pb-12">
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="checker-bg relative overflow-hidden rounded-md border border-[var(--line)] px-6 py-10 sm:px-10" style={{ background: 'linear-gradient(135deg,var(--rail) 55%,color-mix(in srgb,var(--rail) 70%,var(--accent) 30%))', color: 'var(--rail-ink)' }}>
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: 'var(--accent-2)' }}>Gambitra · The Chess Hall</p>
          <h1 className="mt-3 font-sans tracking-tight text-6xl font-bold leading-[0.98] sm:text-7xl">Think beyond<br />the move.</h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--rail-muted)]">Play, learn, practice, and analyze chess in one organized hall — built to teach you <em className="font-sans tracking-tight text-base">why</em> a move is good, not just which move to play.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link to="/play" className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-bold text-[#171008] transition hover:brightness-110" style={{ background: 'linear-gradient(120deg,var(--accent-2),var(--accent))' }}><Swords size={17} />Play a game</Link>
            <a href="#daily" className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent-2)]"><Puzzle size={17} />Daily puzzle</a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent-2)]"><GithubIcon size={17} />GitHub</a>
          </div>
          <p className="mt-5 font-mono text-xs tracking-widest text-[var(--rail-muted)]">e4&nbsp;&nbsp;e5&nbsp;&nbsp;Nf3&nbsp;&nbsp;Nc6&nbsp;&nbsp;Bb5&nbsp;·&nbsp;your move</p>
        </div>
        <Piece color="w" type="n" className="absolute -right-6 bottom-0 h-36 w-36 opacity-30 sm:opacity-95 drop-shadow-[0_24px_24px_rgba(0,0,0,.55)] sm:right-10 sm:h-72 sm:w-72" />
        <Piece color="b" type="q" className="absolute right-40 top-4 hidden h-24 w-24 opacity-40 lg:block" />
        <Piece color="w" type="p" className="absolute bottom-6 right-64 hidden h-16 w-16 opacity-50 lg:block" />
      </motion.header>

      <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Your overview">
        {[
          [Trophy, `${store.stats.w}W · ${store.stats.l}L · ${store.stats.d}D`, total ? `${winRate}% win rate vs engine` : 'No games yet — board awaits'],
          [Puzzle, `${solvedCount}`, 'daily puzzles solved'],
          [Flame, total ? `${total}` : '0', 'games recorded on this device'],
          [GraduationCap, 'Phase 1', 'Academy arrives in Phase 5'],
        ].map(([Icon, big, small]) => (
          <div key={small} className={`${card} border-t-4 border-t-[var(--accent)] transition hover:-translate-y-0.5`}>
            <Icon size={19} className="text-[var(--accent)]" />
            <p className="mt-2 font-sans tracking-tight text-2xl font-bold leading-none">{big}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{small}</p>
          </div>
        ))}
      </section>

      <section id="daily" className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className={card}>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Daily Puzzle</p>
              <h2 className="font-sans tracking-tight text-3xl font-bold">{puzzle.theme}</h2>
              <p className="text-sm text-[var(--muted)]">{new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move · mate in one</p>
            </div>
            <span className={`rounded-md px-3 py-1 text-xs font-bold ${pState === 'solved' ? 'bg-emerald-700 text-white' : pState === 'wrong' ? 'bg-[#b23a2e] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>
              {pState === 'solved' ? 'Solved ✓' : pState === 'wrong' ? 'Not mate — reset' : 'Unsolved'}
            </span>
          </div>
          <Board game={pGame} orientation={new Chess(puzzle.fen).turn()} onMove={puzzleMove} interactive={pState !== 'solved'} sizeClass="w-full max-w-[420px]" />
          <button onClick={() => setShowHint(h => !h)} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"><Lightbulb size={16} />{showHint ? 'Hide hint' : 'Show hint'}</button>
          {showHint && <p className="mt-1 text-sm text-[var(--muted)]">{puzzle.hint}</p>}
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Quick Access</p>
            <div className="mt-3 divide-y divide-[var(--line)]">
              {[
                ['/play', Bot, 'Play vs Engine', 'Casual, Club, or Master — clock optional'],
                ['/play', Swords, 'Local 2-player', 'Pass-and-play duel on one board'],
                ['/analysis', LineChart, 'Analysis Studio', 'Stockfish eval + blunder check · Phase 2'],
                ['/openings', BookOpen, 'Opening Explorer', 'Italian to King’s Indian · Phase 3'],
              ].map(([to, Icon, title, sub]) => (
                <Link key={title} to={to} className="group flex items-center gap-3 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[var(--surface2)] text-[var(--accent)]"><Icon size={19} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{title}</span><span className="block truncate text-xs text-[var(--muted)]">{sub}</span></span>
                  <ArrowRight size={16} className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </Link>
              ))}
            </div>
          </div>
          <div className={card}>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Recent Games</p>
            {store.games.length === 0
              ? <p className="mt-2 text-sm text-[var(--muted)]">Nothing recorded yet. Your first game vs the engine will appear here, saved on this device.</p>
              : <div className="mt-3 overflow-x-auto"><table className="w-full border-collapse text-sm">
                  <thead><tr className="border-b-2 border-[var(--line)] text-left text-[11px] uppercase tracking-widest text-[var(--muted)]">
                    <th className="py-1.5 pr-3 font-bold">Result</th><th className="py-1.5 pr-3 font-bold">Mode</th><th className="py-1.5 pr-3 font-bold">Side</th><th className="py-1.5 pr-3 font-bold">Ply</th><th className="py-1.5 font-bold">Date</th>
                  </tr></thead>
                  <tbody>{store.games.slice(0, 5).map((g, i) => (
                    <tr key={i} className={`border-b border-[var(--line)]/60 ${i % 2 ? 'bg-[var(--surface2)]/50' : ''}`}>
                      <td className="py-2 pr-3"><span className={`px-2 py-0.5 text-xs font-extrabold uppercase ${g.result === 'win' ? 'bg-emerald-700 text-white' : g.result === 'loss' ? 'bg-[#b23a2e] text-white' : 'bg-[var(--surface2)] text-[var(--muted)]'}`}>{g.result}</span></td>
                      <td className="py-2 pr-3 font-semibold">{g.mode}</td>
                      <td className="py-2 pr-3 text-[var(--muted)]">{g.color}</td>
                      <td className="py-2 pr-3 font-mono">{g.moves}</td>
                      <td className="py-2 text-[var(--muted)]">{new Date(g.date).toLocaleDateString()}</td>
                    </tr>))}</tbody>
                </table></div>}
          </div>
          <div className={card}>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--accent)]">Recommended Next</p>
            <p className="mt-2 font-sans tracking-tight text-xl font-semibold">Opening principles, then tactics.</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">Academy lessons (fundamentals → notation → endgames) land in Phase 5. Until then: solve the daily puzzle, then play one Club game and watch where your pieces end up.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
