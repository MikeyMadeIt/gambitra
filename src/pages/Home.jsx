import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { motion } from 'motion/react'
import { Bot, Puzzle, BookOpen, Swords, Lightbulb, ArrowRight, LineChart, GraduationCap, Users, Globe, Flame, Lock } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { Button, Eyebrow } from '../components/ui.jsx'
import { usePrefs } from '../lib/prefs.js'
import { dailyPuzzle, loadStore } from '../lib/store.js'
import PixelIcon from '../components/PixelIcon.jsx'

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
    { to: '/play?mode=ai', Icon: Bot, piece: ['b', 'k'], title: 'Vs Computer', sub: 'Casual, Club, or Master engine', tag: 'GO', cls: 'px-green' },
    { to: '/analysis', Icon: LineChart, piece: ['w', 'b'], title: 'Analyze a Position', sub: 'Real Stockfish in your browser', tag: 'SF', cls: 'px-blue' },
    { to: '/play?mode=local', Icon: Users, piece: ['b', 'n'], title: 'Local 2-Player', sub: 'Pass-and-play on one board', tag: '2P', cls: 'px-orange' },
    { to: '/puzzles', Icon: Puzzle, piece: ['w', 'r'], title: 'Solve a Puzzle', sub: 'Forks, pins, mates and more', tag: 'GO', cls: 'px-red' },
  ]
  return (
    <div className="mx-auto w-full max-w-[1240px] px-3.5 pb-28 pt-4 sm:px-5 sm:pt-5 lg:pb-16 lg:pt-8">
      {/* Hero — open arena, no card. Polished line-art pieces over a fading checker field. */}
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative pb-2 pt-4 [overflow-x:clip] sm:pb-4 sm:pt-10 lg:pb-8 lg:pt-14">
        {/* background art: checker field fading out + contour rings */}
        <div aria-hidden className="pointer-events-none absolute -inset-x-4 -top-16 bottom-0 sm:-inset-x-10"
          style={{ backgroundImage: 'repeating-conic-gradient(color-mix(in srgb, var(--ink) 3%, transparent) 0% 25%, transparent 0% 50%)', backgroundSize: '64px 64px', maskImage: 'radial-gradient(760px 460px at 80% 34%, black, transparent 70%)', WebkitMaskImage: 'radial-gradient(760px 460px at 80% 34%, black, transparent 70%)' }} />
        <div aria-hidden className="pointer-events-none absolute -right-16 top-0 h-[420px] w-[420px] opacity-70"
          style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 22%, transparent), transparent 65%)' }} />
        {/* castle hall dressing: banners + torches (original pixel shapes) */}
        <div aria-hidden className="castle-wall pointer-events-none absolute inset-x-0 top-0 h-full opacity-40" />
        <div aria-hidden className="pointer-events-none absolute right-[6%] top-0 hidden gap-16 md:flex">
          {['#7a2430','#2f5d3a','#31456e'].map(c=>(
            <span key={c} className="block w-12 border-[3px] border-[#171008] pt-3 text-center" style={{background:c,height:110,clipPath:'polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)'}}>
              <Piece color="w" type="n" className="mx-auto h-9 w-9 opacity-90" />
            </span>))}
        </div>
        <div aria-hidden className="pointer-events-none absolute right-[42%] top-16 hidden lg:block">
          <span className="torch block h-8 w-4 bg-[#ffb02e] [clip-path:polygon(50%_0,100%_70%,70%_100%,30%_100%,0_70%)]" />
          <span className="mx-auto block h-10 w-2 bg-[#4a3220]" />
        </div>
        <div aria-hidden className="pointer-events-none absolute right-[10%] top-[46%] hidden items-end md:flex">
          <Piece color="w" type="q" className="floaty h-52 w-52 drop-shadow-[6px_8px_0_rgba(0,0,0,.35)]" />
          <Piece color="b" type="n" className="floaty -ml-8 h-36 w-36 drop-shadow-[5px_6px_0_rgba(0,0,0,.35)]" style={{ '--rot': '5deg', animationDelay: '.9s' }} />
        </div>
        <Piece color="w" type="q" className="floaty pointer-events-none absolute right-1 top-20 h-16 w-16 opacity-25 md:hidden" />
        <div className="relative max-w-xl">
          <p className="px-chip px-orange inline-flex items-center gap-2 px-3.5 py-1.5 text-[12px]">
            <Flame size={13} /> The chess arena{profile ? ` · ${profile.name}` : ''}
          </p>
          <h1 className="font-castle mt-3 text-[58px] sm:mt-4 leading-[0.82] sm:text-[92px] lg:text-[110px]">Every Move<br/>Has a <span className="text-[var(--accent)] [text-shadow:3px_3px_0_rgba(0,0,0,.45)]">Purpose.</span></h1>
          <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-[var(--muted)]">
            Play, learn, practice, and analyze chess in one arena — built to teach you <strong className="text-[var(--ink)]">why</strong> a move is good, not just which move to play.
          </p>
          <div className="mt-6 flex w-full flex-col gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link to="/play" className="w-full sm:w-auto"><Button size="lg" className="w-full sm:min-w-44"><Swords size={19} />Start Playing</Button></Link>
            {profile
              ? <a href="#daily" className="w-full sm:w-auto"><Button size="lg" variant="soft" className="w-full sm:w-auto"><Puzzle size={18} />Daily puzzle</Button></a>
              : <Link to="/academy" className="w-full sm:w-auto"><Button size="lg" variant="blue" className="w-full sm:w-auto">Explore Chess</Button></Link>}
          </div>
          <p className="mt-4 flex max-w-md items-start gap-2 text-[13px] font-semibold leading-relaxed text-[var(--muted)]">
            <Lock size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" />
            Guest play is free and uncounted. Stats, saved games, and analysis unlock with an account — real accounts arrive in Phase 7.
          </p>
        </div>
        <div aria-hidden className="relative mt-9 overflow-hidden sm:mt-12 border-y-[3px] border-[#171008] bg-black/20 py-3"
          style={{ maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)' }}>
          <div className="ticker flex w-max items-center gap-10 pr-10">
            {[...MARQUEE, ...MARQUEE].map((pc, i) => (
              <Piece key={i} color={pc[0]} type={pc[1]} className={`${i % 3 === 0 ? 'h-12 w-12' : 'h-9 w-9'} shrink-0 ${i % 4 === 1 ? 'opacity-60' : 'opacity-95'}`} />
            ))}
          </div>
        </div>
      </motion.header>

      {/* Game modes */}
      <section className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-3 lg:grid-cols-4" aria-label="Game modes">
        {modes.map(({ to, Icon, piece, title, sub, tag, cls }, i) => (
          <motion.div key={title} className="h-full" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.4 }}>
            {to.startsWith('#')
              ? <a href={to} className={`px-bar ${cls} group relative flex h-full flex-col p-3.5 transition hover:-translate-y-1 sm:p-5`}>
                  <ModeCard Icon={Icon} piece={piece} title={title} sub={sub} tag={tag} /></a>
              : <Link to={to} className={`px-bar ${cls} group relative flex h-full flex-col p-3.5 transition hover:-translate-y-1 sm:p-5`}>
                  <ModeCard Icon={Icon} piece={piece} title={title} sub={sub} tag={tag} /></Link>}
          </motion.div>
        ))}
      </section>

      {/* Daily puzzle + ways in */}
      <section id="daily" className="mt-10 grid scroll-mt-24 gap-10 sm:mt-14 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <Eyebrow>Daily puzzle</Eyebrow>
              <h2 className="font-castle mt-1 text-5xl leading-[0.9]">{puzzle.theme}</h2>
              <p className="mt-0.5 text-sm font-semibold text-[var(--muted)]">{new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move · mate in one</p>
            </div>
            <span className={`px-chip px-3 py-1 text-[12px] ${pState === 'solved' ? 'px-green' : pState === 'wrong' ? 'px-red' : 'px-soft'}`}>
              {pState === 'solved' ? 'Solved ✓' : pState === 'wrong' ? 'Not mate — reset' : 'Unsolved'}
            </span>
          </div>
          <Board game={pGame} orientation={new Chess(puzzle.fen).turn()} onMove={puzzleMove} interactive={pState !== 'solved'} sizeClass="w-full max-w-[480px]" />
          <div className="mt-4 flex w-full max-w-[480px] flex-col gap-2.5 sm:flex-row">
            <button onClick={() => setShowHint(h => !h)} className="px-btn px-orange flex h-12 flex-1 items-center justify-center gap-1.5 text-[14px]">
              <Lightbulb size={16} />{showHint ? 'Hide hint' : 'Show hint'}
            </button>
            <button onClick={() => { setPFen(puzzle.fen); setPState('open'); setAttempts(0); setShowHint(false) }} className="px-btn px-orange flex h-12 flex-1 items-center justify-center gap-1.5 text-[14px]">
              Reset puzzle
            </button>
          </div>
          <p className="mt-2.5 text-[13px] font-semibold text-[var(--muted)]">
            {pState === 'solved' ? `Solved in ${attempts} ${attempts === 1 ? 'try' : 'tries'} — guest solves are not counted.` : attempts ? `${attempts} ${attempts === 1 ? 'try' : 'tries'} so far. One move mates.` : 'One move mates. Tap a piece to see its legal squares.'}
          </p>
          {showHint && <p className="px-panel mt-2 max-w-[480px] px-4 py-3 text-[15px] font-medium">{puzzle.hint}</p>}
        </div>
        <div>
          <Eyebrow>Study hall</Eyebrow>
          <h2 className="font-castle mt-1 text-5xl leading-[0.9]">Get stronger, on purpose.</h2>
          <div className="mt-4">
            {[
              ['/analysis', 'wb', 'Analysis Studio', 'Stockfish eval + best moves', 'SF', 'px-blue'],
              ['/openings', 'br', 'Opening Explorer', 'Italian to King’s Indian, move by move', '12', 'px-green'],
              ['/puzzles', 'wq', 'Tactical Puzzles', 'Forks, pins, mates, streaks', '20', 'px-orange'],
              ['/academy', 'bk', 'Chess Academy', 'Fundamentals to endgames', '16', 'px-red'],
            ].map(([to, pc, title, sub, phase, cls]) => (
              <Link key={title} to={to} className={`px-bar ${cls} group mb-2.5 flex min-h-16 items-center gap-3 px-3.5 py-3 sm:gap-3.5 sm:px-4 transition hover:-translate-y-0.5`}>
                <Piece color={pc[0]} type={pc[1]} className="h-11 w-11 shrink-0 drop-shadow-[2px_2px_0_rgba(0,0,0,.35)]" />
                <span className="min-w-0 flex-1">
                  <span className="font-pixel block text-[15px] uppercase leading-tight">{title}</span>
                  <span className="block text-[13.5px] font-semibold leading-snug text-white/85 sm:truncate sm:text-[14px]">{sub}</span>
                </span>
                <span className="px-badge shrink-0 px-2 py-0.5 text-[18px] leading-none text-[#ffe08a]">{phase}</span>
              </Link>
            ))}
          </div>
          <p className="mt-8 flex items-start gap-3 text-sm font-medium leading-relaxed text-[var(--muted)]">
            <Piece color="b" type="n" className="mt-0.5 h-8 w-8 shrink-0" />
            <span><strong className="text-[var(--ink)]">Recommended next:</strong> opening principles, then tactics. Start with opening principles, then tactics — or solve the daily puzzle and play one Club game.</span>
          </p>
        </div>
      </section>

      {/* Explore + (profile only) progress & recent */}
      <section className="mt-10 sm:mt-14">
        <Eyebrow>Explore Gambitra</Eyebrow>
        <h2 className="font-castle mt-1 text-5xl leading-[0.9]">One arena, every tool.</h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5">
          {[['/openings','br','Opening Explorer','px-green'],['/analysis','wb','Analysis Studio','px-blue'],['/academy','bk','Chess Academy','px-orange'],['/puzzles','wq','Tactical Puzzles','px-red'],['/review','wn','Game Review','px-blue']].map(([to,pc,title,cls])=>(
            <Link key={to} to={to} className={`px-bar ${cls} group flex flex-col items-start gap-2 p-3.5 transition hover:-translate-y-1 last:col-span-2 sm:p-4 lg:last:col-span-1`}>
              <Piece color={pc[0]} type={pc[1]} className="h-10 w-10 drop-shadow-[3px_3px_0_rgba(0,0,0,.35)] transition group-hover:-translate-y-1 sm:h-12 sm:w-12" />
              <span className="font-pixel text-[13px] uppercase leading-tight sm:text-[14px]">{title}</span>
            </Link>))}
        </div>
      </section>
      {profile && (() => { const st = loadStore(); const games = st.games || []; const pl = st.puzzleLog || []
        const solved = pl.filter(x=>x.solved).length
        return (<section className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-2 lg:gap-6">
          <div>
            <Eyebrow>Learning progress</Eyebrow>
            <h2 className="font-castle mt-1 text-5xl leading-[0.9]">Keep the streak alive.</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[['Lessons completed', (st.lessonsDone||[]).length + ' / 16','book'],['Puzzles solved', solved,'potion'],
                ['Puzzle accuracy', pl.length ? Math.round(solved/pl.length*100)+'%' : '—','gem'],['Games played', games.length,'sword']].map(([label,value,icon])=>(
                <div key={label} className="px-panel p-4 text-center"><PixelIcon name={icon} className="mx-auto h-9 w-9" />
                  <p className="font-mono text-3xl leading-none">{value}</p>
                  <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">{label}</p></div>))}
            </div>
          </div>
          <div>
            <Eyebrow>Recent games</Eyebrow>
            <h2 className="font-castle mt-1 text-5xl leading-[0.9]">Review and grow.</h2>
            {games.length === 0 ? <p className="px-panel mt-4 p-5 font-semibold">No counted games yet — finish one vs Computer and it lands here.</p> :
              <div className="mt-4 space-y-2">{games.slice(0,5).map((g,i)=>(
                <div key={i} className="px-panel flex items-center gap-3 px-4 py-3">
                  <PixelIcon name={g.result==='win'?'trophy':g.result==='loss'?'heart':'shield'} className="h-8 w-8 shrink-0" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-bold">{g.title || 'Game'}</span>
                  <span className="text-sm font-semibold text-[var(--muted)]">{g.result} · {new Date(g.date).toLocaleDateString()}</span></span>
                  {g.pgn && <button className="px-chip px-blue px-3 py-2 text-[12px]" onClick={()=>{sessionStorage.setItem('gambitra_review_pgn', g.pgn); location.href='/review'}}>Review</button>}
                </div>))}</div>}
          </div>
        </section>) })()}
    </div>
  )
}
function ModeCard({ Icon, piece, title, sub, tag }) {
  return (<>
    <span className="flex items-start justify-between gap-2">
      <Piece color={piece[0]} type={piece[1]} className="h-11 w-11 drop-shadow-[2px_2px_0_rgba(0,0,0,.35)] sm:h-14 sm:w-14 transition group-hover:-translate-y-1" />
      <span className="px-badge px-2.5 py-1 text-[20px] leading-none text-[#ffe08a]">{tag}</span>
    </span>
    <span className="font-pixel mt-2.5 block text-[15px] uppercase leading-tight sm:mt-3 sm:text-[17px] [text-shadow:2px_2px_0_rgba(0,0,0,.3)]">{title}</span>
    <span className="mt-1 block flex-1 text-[13.5px] font-semibold leading-snug text-white/85 sm:text-[14.5px]">{sub}</span>
    <span className="mt-2.5 flex items-center gap-1 font-pixel text-[13px] uppercase sm:mt-3">Enter<ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
  </>)
}
