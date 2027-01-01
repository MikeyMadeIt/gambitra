import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chess } from 'chess.js'
import { ArrowRight, ArrowUpRight, Lightbulb, RotateCcw, Swords } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import { dailyPuzzle, loadStore, recordPuzzle } from '../lib/store.js'

export default function Home() {
  const puzzle = useMemo(dailyPuzzle, [])
  const [pFen, setPFen] = useState(puzzle.fen)
  const [pState, setPState] = useState('open')
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const pGame = useMemo(() => new Chess(pFen), [pFen])
  const st = loadStore(); const games = st.games || []; const pl = st.puzzleLog || []
  const solved = pl.filter(x => x.solved).length
  function puzzleMove(m) {
    if (pState === 'solved') return
    const g = new Chess(pFen)
    try { g.move({ ...m, promotion: m.promotion || 'q' }) } catch { return }
    setAttempts(a => a + 1); setPFen(g.fen())
    if (g.isCheckmate()) { setPState('solved'); recordPuzzle({ id: 'daily-' + puzzle.date, category: 'Daily', solved: true, tries: attempts + 1, date: Date.now() }) }
    else { setPState('wrong'); setTimeout(() => { setPFen(puzzle.fen); setPState('open') }, 1100) }
  }
  const paths = [
    ['01', '/play', 'w', 'n', 'Play', 'Vs Computer or a friend. Pick a side, pick a clock, go.'],
    ['02', '/academy', 'b', 'b', 'Learn', 'Openings, puzzles and lessons that explain the why.'],
    ['03', '/analysis', 'w', 'q', 'Analyze', 'Real Stockfish on any position, FEN or PGN.'],
  ]
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6 lg:pb-14">
      {/* Hero = the board itself. No marquee, no floating art, no card wall. */}
      <header className="hero-wrap grid items-center gap-10 pb-12 pt-6 sm:pt-10 lg:grid-cols-[1fr_minmax(380px,480px)] lg:gap-16 lg:pb-20 lg:pt-14">
        <div aria-hidden className="hero-ghost">GAMBITRA</div>
        <div>
          <span className="hero-sticker">Pixel chess · No account</span>
          <h1 className="font-castle mt-3 text-[64px] leading-[0.85] sm:text-[96px] lg:text-[118px]">Think<br/>beyond<br/>the <span className="hero-mark">move.</span></h1>
          <p className="mt-5 max-w-md text-[17px] font-medium leading-relaxed text-[var(--muted)]">Play, learn and analyze chess in one clean arena. Your games, streaks and library save on this device — nothing to sign up for.</p>
          <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/play" className="px-btn px-green flex h-14 w-full items-center justify-center gap-2 px-8 text-[15px] sm:w-auto"><Swords size={18}/>Play chess</Link>
            <Link to="/puzzles" className="px-btn px-soft flex h-14 w-full items-center justify-center gap-2 px-8 text-[15px] sm:w-auto">Puzzles<ArrowRight size={17}/></Link>
          </div>
          {(games.length > 0 || solved > 0) && (
            <p className="mt-6 font-pixel text-[12px] uppercase tracking-wider text-[var(--muted)]">
              {games.length} games · {solved} puzzles solved · {(st.lessonsDone||[]).length}/16 lessons
            </p>)}
        </div>
        <div id="daily" className="board-stage scroll-mt-28">
                    <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="font-pixel text-[11px] uppercase tracking-[0.22em] text-[var(--muted)]">Daily puzzle — mate in one</p>
              <h2 className="font-castle mt-1 text-4xl leading-none">{puzzle.theme}</h2>
            </div>
            <span className={`px-chip px-3 py-1.5 text-[11px] ${pState==='solved'?'px-green':pState==='wrong'?'px-red':'px-soft'}`}>
              {pState==='solved'?'Solved ✓':pState==='wrong'?'Not mate':'Your move'}
            </span>
          </div>
          <div className="board-stage-inner"><span className="stage-badge -top-4 left-3 bg-[#fbbf24] text-[#451a03]">Daily mate</span><span className="stage-badge -bottom-4 right-3 bg-[#a3e635] text-[#1a2e05]">1 move only</span><Board game={pGame} orientation={new Chess(puzzle.fen).turn()} onMove={puzzleMove} interactive={pState!=='solved'} sizeClass="w-full" /></div>
          <div className="mt-3 flex gap-2.5">
            <button onClick={() => setShowHint(h=>!h)} className="px-btn px-soft flex h-12 flex-1 items-center justify-center gap-1.5 text-[13px]"><Lightbulb size={15}/>{showHint?'Hide hint':'Hint'}</button>
            <button onClick={() => { setPFen(puzzle.fen); setPState('open'); setAttempts(0); setShowHint(false) }} className="px-btn px-soft flex h-12 flex-1 items-center justify-center gap-1.5 text-[13px]"><RotateCcw size={15}/>Reset</button>
          </div>
          <p className="mt-2.5 text-[13px] font-semibold text-[var(--muted)]">
            {pState==='solved' ? `Solved in ${attempts} ${attempts===1?'try':'tries'}.` : `${new Chess(puzzle.fen).turn()==='w'?'White':'Black'} to move. One move mates.`}
            {showHint && <span className="mt-1 block text-[var(--ink)]">{puzzle.hint}</span>}
          </p>
        </div>
      </header>

      <div aria-hidden className="checker-strip" />
      {/* Three doors. That's the whole product. */}
      <nav aria-label="Start" className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
        {paths.map(([num,to,c,t,title,sub],i) => (
          <Link key={num} to={to} className={`door-tile group block p-5 sm:p-6 ${['door-lime','door-violet','door-amber'][i]}`}>
            <span className="flex items-start justify-between"><Piece color={c} type={t} className="h-16 w-16 transition group-hover:-translate-y-1.5 sm:h-20 sm:w-20" /><span className="font-mono text-3xl opacity-60">{num}</span></span>
            <span className="font-castle mt-3 flex items-center gap-2 text-5xl leading-none">{title}<ArrowUpRight size={28}/></span>
            <span className="mt-2 block text-[15px] font-semibold leading-snug opacity-80">{sub}</span>
          </Link>
        ))}
      </nav>

      {games.length > 0 && (
        <section className="mt-10">
          <div className="flex items-end justify-between"><h2 className="font-castle text-4xl leading-none">Recent games</h2>
          <Link to="/statistics" className="font-pixel py-2 text-[12px] uppercase text-[var(--accent)]">Statistics</Link></div>
          <div className="mt-3">
            {games.slice(0,4).map((g,i)=>(
              <div key={i} className="flex items-center gap-3 border-b border-[var(--line)] py-3.5">
                <span className={`px-chip px-2.5 py-1 text-[11px] ${g.result==='win'?'px-green':g.result==='loss'?'px-red':'px-soft'}`}>{g.result}</span>
                <span className="min-w-0 flex-1 truncate font-bold">{g.title||'Game'} <span className="font-semibold text-[var(--muted)]">· {new Date(g.date).toLocaleDateString()}</span></span>
                {g.pgn && <button className="px-btn px-soft px-4 py-2.5 text-[12px]" onClick={()=>{sessionStorage.setItem('gambitra_review_pgn',g.pgn);location.href='/review'}}>Review</button>}
              </div>))}
          </div>
        </section>
      )}
    </div>
  )
}
