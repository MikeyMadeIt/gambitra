import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, SkipForward, Check, X, Heart, Play, Flame } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import PixelIcon from '../components/PixelIcon.jsx'
import { Button, Eyebrow, Segmented } from '../components/ui.jsx'
import { OPENINGS, OPENING_CATS, PUZZLE_SET, PUZZLE_CATS, DIFFS, LESSONS, PATHS } from '../lib/data.js'
import { loadStore, patchStore, recordPuzzle, toast } from '../lib/store.js'
import { usePrefs } from '../lib/prefs.js'
import { sfx } from '../lib/sound.js'

function fenAfter(line, ply) {
  const g = new Chess()
  for (const m of line.slice(0, ply)) { try { g.move(m) } catch { break } }
  return g
}
export function Openings() {
  const [q, setQ] = useState(''), [cat, setCat] = useState('All')
  const [sel, setSel] = useState(null), [ply, setPly] = useState(0), [alt, setAlt] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const [autoplay, setAutoplay] = useState(false)
  useEffect(() => { if (!autoplay || !sel) return; if (ply >= line.length) { setAutoplay(false); return }
    const t = setTimeout(() => { setPly(p => Math.min(line.length, p + 1)); sfx.move() }, 900); return () => clearTimeout(t) }, [autoplay, ply, sel, line.length])
  const list = OPENINGS.filter(o => (cat === 'All' || o.cat === cat) && (o.name + o.eco).toLowerCase().includes(q.toLowerCase()))
  const line = sel ? (alt ? sel.alt : sel.line) : []
  const game = useMemo(() => sel ? fenAfter(line, ply) : new Chess(), [sel, alt, ply])
  function open(o) { setSel(o); setPly(0); setAlt(false); setQuiz(null); scrollTo({ top: 0, behavior: 'smooth' }) }
  function practice() {
    if (!sel) return
    const at = Math.min(ply, line.length - 1)
    const g = fenAfter(line, at)
    const correct = line[at]
    const others = g.moves().filter(m => m !== correct).sort(() => 0.5 - Math.random()).slice(0, 3)
    setQuiz({ at, correct, options: [...others, correct].sort(() => 0.5 - Math.random()), picked: null })
  }
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Opening Explorer</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Explore the Art of Openings</h1>
      {!sel && <>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <label className="px-input flex h-12 flex-1 items-center gap-2 px-3">
            <Search size={18} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search opening or ECO…" className="w-full bg-transparent font-semibold outline-none" aria-label="Search openings" />
          </label>
        </div>
        <div className="chip-row mt-3" role="group" aria-label="Opening category">
          {OPENING_CATS.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`px-chip px-3 py-2 text-[12px] ${cat === c ? 'px-gold' : 'px-soft'}`}>{c}</button>)}
        </div>
        {list.length === 0 && <p className="px-panel mt-6 p-6 text-center font-semibold">No openings in this category yet — try Open Games or clear the search.</p>}
        <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {list.map(o => (
            <article key={o.id} className={`px-bar ${o.color} flex flex-col p-4 sm:p-5`}>
              <span className="flex items-start justify-between">
                <Piece color={o.piece[0]} type={o.piece[1]} className="h-12 w-12 drop-shadow sm:h-16 sm:w-16-[3px_3px_0_rgba(0,0,0,.35)]" />
                <span className="px-badge px-2.5 py-1 text-[18px] leading-none text-[#ffe08a]">{o.eco}</span>
              </span>
              <h2 className="font-pixel mt-2 text-[18px] uppercase [text-shadow:2px_2px_0_rgba(0,0,0,.3)]">{o.name}</h2>
              <p className="text-[13px] font-extrabold uppercase tracking-wider text-white/75">{o.cat} · {o.diff}</p>
              <p className="mt-1 flex-1 text-[14.5px] font-semibold leading-snug text-white/90">{o.desc}</p>
              <div className="pointer-events-none mx-auto my-3 w-44 max-w-full"><Board game={fenAfter(o.line, o.line.length)} interactive={false} force2d sizeClass="w-44" /></div>
              <button onClick={() => open(o)} className="px-btn px-dark flex h-12 items-center justify-center gap-2 text-[14px]">Explore opening</button>
            </article>
          ))}
        </div>
      </>}
      {sel && (
        <div className="mt-4">
          <button onClick={() => setSel(null)} className="inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]"><ChevronLeft size={15} />All openings</button>
          <div className="mt-2 grid gap-5 lg:mt-3 lg:grid-cols-[minmax(0,600px)_1fr] lg:gap-6">
            <div>
              <Board game={game} orientation={sel.piece[0]} interactive={false} />
              <div className="mt-3 flex flex-wrap gap-2">
                <button aria-label="Previous" onClick={() => setPly(p => Math.max(0, p - 1))} className="px-chip px-soft flex h-12 w-12 items-center justify-center"><ChevronLeft size={18} /></button>
                <button aria-label="Next" onClick={() => setPly(p => Math.min(line.length, p + 1))} className="px-chip px-soft flex h-12 w-12 items-center justify-center"><ChevronRight size={18} /></button>
                <Button variant="blue" onClick={() => { setAlt(a => !a); setPly(0); setQuiz(null) }}>{alt ? 'Main line' : 'Alternative variation'}</Button>
                <Button variant="orange" onClick={practice}>Practice: next move?</Button>
                <Button variant="soft" onClick={() => { if (ply >= line.length) setPly(0); setAutoplay(a => !a) }}>{autoplay ? 'Pause line' : '▶ Play line'}</Button>
              </div>
              <p className="px-panel mt-3 px-4 py-3 font-semibold" role="status">
                {ply === 0 ? 'Starting position. Step through the line.' : <><strong>{Math.ceil(ply / 2)}{ply % 2 ? '.' : '…'} {line[ply - 1]}</strong>{!alt && sel.notes[ply - 1] ? ` — ${sel.notes[ply - 1]}` : ''}</>}
              </p>
              {quiz && (
                <div className="px-panel mt-3 p-4">
                  <p className="font-bold">Position after {quiz.at} moves — what is the book move?</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {quiz.options.map(m => (
                      <button key={m} disabled={quiz.picked} onClick={() => { setQuiz({ ...quiz, picked: m }); if (m === quiz.correct) { sfx.win(); setPly(quiz.at + 1) } else sfx.lose() }}
                        className={`px-chip flex min-h-12 items-center justify-center px-3 py-2.5 text-[15px] ${quiz.picked && m === quiz.correct ? 'px-green' : quiz.picked === m ? 'px-red' : 'px-soft'}`}>{m}</button>
                    ))}
                  </div>
                  {quiz.picked && <p className="mt-2 font-semibold">{quiz.picked === quiz.correct ? 'Correct — that is the main line.' : `Not quite — the book move is ${quiz.correct}.`}</p>}
                </div>
              )}
            </div>
            <aside className="flex flex-col gap-3 sm:gap-4">
              <section className="px-panel p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-castle text-5xl leading-[0.9]">{sel.name}</h2>
                    <p className="text-sm font-extrabold uppercase tracking-wider text-[var(--muted)]">{sel.eco} · {sel.cat} · {sel.diff}</p></div>
                  <Piece color={sel.piece[0]} type={sel.piece[1]} className="h-16 w-16" />
                </div>
                <p className="mt-2 font-medium text-[var(--muted)]">{sel.desc}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {line.map((m, i) => <button key={i} onClick={() => setPly(i + 1)} className={`px-chip flex min-h-11 items-center px-3 py-1 text-[13px] ${ply === i + 1 ? 'px-gold' : 'px-soft'}`}>{i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{m}</button>)}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button onClick={() => {
                    patchStore(s => ({ library: [{ id: Date.now(), kind: 'opening', title: sel.name, openingId: sel.id, date: Date.now() }, ...(s.library || [])] }))
                    toast('Saved to Library')
                  }}><Heart size={15} />Save to Library</Button>
                  <Link to="/play?mode=ai"><Button variant="blue" className="w-full"><Play size={15} />Practice vs AI</Button></Link>
                </div>
              </section>
              {[['Strategic ideas', sel.ideas, 'star'], ['Common traps', sel.traps, 'flame'], ['Advantages', sel.pros, 'shield'], ['Watch out', sel.cons, 'heart']].map(([t, items, icon]) => (
                <section key={t} className="px-panel p-5">
                  <p className="flex items-center gap-2 font-display text-[11px]"><PixelIcon name={icon} className="h-6 w-6" />{t.toUpperCase()}</p>
                  <ul className="mt-2 space-y-1.5 font-medium">{items.map(x => <li key={x} className="flex gap-2"><Check size={17} className="mt-0.5 shrink-0 text-[#69b93e]" />{x}</li>)}</ul>
                </section>
              ))}
            </aside>
          </div>
        </div>
      )}
    </div>
  )
}

export function Puzzles() {
  const [params] = useSearchParams()
  const [cat, setCat] = useState(params.get('cat') || 'All'), [diff, setDiff] = useState('All')
  const pool = PUZZLE_SET.filter(p => (cat === 'All' || p.cat === cat) && (diff === 'All' || p.diff === diff))
  const [idx, setIdx] = useState(0)
  const puzzle = pool[idx % Math.max(pool.length, 1)] || PUZZLE_SET[0]
  const [fen, setFen] = useState(puzzle.fen), [step, setStep] = useState(0)
  const [state, setState] = useState('open'), [hint, setHint] = useState(false), [tries, setTries] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const startRef = useRef(Date.now())
  useEffect(() => { setFen(puzzle.fen); setStep(0); setState('open'); setHint(false); setTries(0); setSeconds(0); startRef.current = Date.now() }, [puzzle.id])
  useEffect(() => { if (state !== 'open') return; const iv = setInterval(() => setSeconds(Math.floor((Date.now() - startRef.current) / 1000)), 500); return () => clearInterval(iv) }, [state, puzzle.id])
  const game = useMemo(() => new Chess(fen), [fen])
  const log = loadStore().puzzleLog || []
  const solved = log.filter(x => x.solved).length
  const accuracy = log.length ? Math.round(solved / log.length * 100) : null
  function onMove(m) {
    if (state !== 'open') return
    const uci = m.from + m.to
    const expected = puzzle.sol[step]
    if (uci !== expected) {
      setTries(t => t + 1); setState('wrong'); sfx.illegal()
      setTimeout(() => setState('open'), 900); return
    }
    const g = new Chess(fen)
    try { g.move({ ...m, promotion: m.promotion || 'q' }) } catch { return }
    sfx.capture()
    const nextStep = step + 1
    if (nextStep >= puzzle.sol.length) {
      setFen(g.fen()); setStep(nextStep); setState('solved'); sfx.win()
      recordPuzzle({ id: puzzle.id, cat: puzzle.cat, diff: puzzle.diff, solved: true, tries: tries + 1, seconds, date: Date.now() })
      return
    }
    // opponent reply after a beat, so the player's move lands first
    setFen(g.fen()); setStep(nextStep); setState('replying')
    const reply = puzzle.sol[nextStep]
    setTimeout(() => {
      try { g.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: 'q' }) } catch {}
      sfx.move(); setFen(g.fen()); setStep(nextStep + 1)
      if (nextStep + 1 >= puzzle.sol.length) { setState('solved'); sfx.win(); recordPuzzle({ id: puzzle.id, cat: puzzle.cat, diff: puzzle.diff, solved: true, tries: tries + 1, seconds, date: Date.now() }) }
      else setState('open')
    }, 550)
  }
  function giveUp() {
    setState('shown')
    recordPuzzle({ id: puzzle.id, cat: puzzle.cat, diff: puzzle.diff, solved: false, tries, seconds, date: Date.now() })
    const g = new Chess(puzzle.fen)
    for (const u of puzzle.sol) { try { g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: 'q' }) } catch { break } }
    setFen(g.fen())
  }
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Tactical Puzzles</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Train Your Tactics</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <>
          <span className="px-chip px-gold flex items-center gap-1.5 px-3 py-2 text-[13px]"><Flame size={14} />Solved {solved}</span>
          <span className="px-chip px-soft px-3 py-2 text-[13px]">Accuracy {accuracy == null ? '—' : accuracy + '%'}</span>
          <span className="px-chip px-soft px-3 py-2 text-[13px]">Attempts {log.length}</span>
        </>
      </div>
      <div className="chip-row mt-4" role="group" aria-label="Puzzle category">
        {PUZZLE_CATS.map(c => <button key={c} onClick={() => { setCat(c); setIdx(0) }} aria-pressed={cat === c} className={`px-chip px-3 py-2 text-[12px] ${cat === c ? 'px-gold' : 'px-soft'}`}>{c}</button>)}
      </div>
      <div className="mt-2 max-w-md"><Segmented label="Difficulty" value={diff} onChange={d => { setDiff(d); setIdx(0) }} options={DIFFS.map(d => ({ value: d, label: { All: 'All', Beginner: 'Beg', Intermediate: 'Int', Advanced: 'Adv', Expert: 'Exp' }[d] || d }))} /></div>
      {pool.length === 0 ? <p className="px-panel mt-6 p-6 text-center font-semibold">No puzzles at this filter yet — widen category or difficulty.</p> : (
        <div className="mt-5 grid gap-5 sm:mt-6 lg:grid-cols-[minmax(0,600px)_1fr] lg:gap-6">
          <Board game={game} orientation={new Chess(puzzle.fen).turn()} onMove={onMove} interactive={state === 'open'} arrows={hint && state === 'open' && puzzle.sol[step] ? [[puzzle.sol[step].slice(0, 2), puzzle.sol[step].slice(2, 4)]] : []} />
          <aside className="flex flex-col gap-3 sm:gap-4">
            <section className="px-panel p-4 sm:p-5">
              <div className="flex items-center gap-3"><PixelIcon name="potion" className="h-10 w-10" />
                <div><h2 className="font-castle text-4xl leading-[0.9]">{puzzle.cat}</h2>
                  <p className="text-sm font-extrabold uppercase tracking-wider text-[var(--muted)]">{puzzle.diff} · {new Chess(puzzle.fen).turn() === 'w' ? 'White' : 'Black'} to move · {seconds}s · move {Math.floor(step / 2) + 1}</p></div>
              </div>
              <p className="mt-3 font-semibold" role="status">
                {state === 'solved' ? `Solved in ${seconds}s${tries ? ` after ${tries} wrong ${tries === 1 ? 'try' : 'tries'}` : ' — first try!'}` :
                 state === 'wrong' ? 'Not the move — look for checks, captures, threats.' : state === 'replying' ? 'Good. Watch the reply…' :
                 state === 'shown' ? 'Solution shown on the board.' : 'Find the best move. Tap a piece to see legal squares.'}
              </p>
              {(state === 'solved' || state === 'shown') && <p className="mt-2 font-medium text-[var(--muted)]">{puzzle.why}</p>}
              {hint && state === 'open' && <p className="mt-2 font-medium">{puzzle.hint}</p>}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="orange" onClick={() => setHint(h => !h)}><Lightbulb size={15} />{hint ? 'Hide hint' : 'Hint'}</Button>
                <Button variant="soft" onClick={() => { setFen(puzzle.fen); setStep(0); setState('open') }}><RotateCcw size={15} />Reset</Button>
                <Button variant="blue" onClick={giveUp} disabled={state !== 'open'}>Show solution</Button>
                <Button onClick={() => setIdx(i => i + 1)}><SkipForward size={15} />{state === 'solved' || state === 'shown' ? 'Next puzzle' : 'Skip'}</Button>
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--muted)]">Puzzle {(idx % pool.length) + 1} of {pool.length} in this filter · score: {state === 'solved' ? (tries === 0 ? '+10' : '+5') : '—'}{' · counted locally'}</p>
            </section>
            <section className="px-panel p-4 sm:p-5">
              <p className="font-display text-[11px]">HOW TO SOLVE</p>
              <ul className="mt-2 space-y-1.5 font-medium">
                <li>1. Checks first — forcing moves narrow the search.</li>
                <li>2. Captures and threats next.</li>
                <li>3. Name the pattern: fork, pin, skewer, mate.</li>
              </ul>
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}

export function Academy() {
  const [path, setPath] = useState('All')
  const [sel, setSel] = useState(null), [ply, setPly] = useState(0), [picked, setPicked] = useState(null)
  const done = loadStore().lessonsDone || []
  const list = LESSONS.filter(l => path === 'All' || l.path === path)
  const game = useMemo(() => {
    if (!sel) return new Chess()
    const g = new Chess(sel.fen)
    for (const m of sel.demo.slice(0, ply)) { try { g.move(m) } catch { break } }
    return g
  }, [sel, ply])
  function open(l) { setSel(l); setPly(0); setPicked(null); scrollTo({ top: 0, behavior: 'smooth' }) }
  function complete() {
    patchStore(s => ({ lessonsDone: [...new Set([...(s.lessonsDone || []), sel.id])] }))
    sfx.win(); toast('Lesson complete')
  }
  const next = sel ? LESSONS[LESSONS.indexOf(sel) + 1] : null
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Chess Academy</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Learn Chess. Master the Board.</h1>
      <p className="mt-1 font-semibold text-[var(--muted)]">
        {`${done.length} / ${LESSONS.length} lessons completed on this device.`}
        {done.length > 0 && <> <button className="font-extrabold text-[var(--accent)] underline" onClick={() => { const l = LESSONS.find(x => !done.includes(x.id)); if (l) open(l) }}>Continue learning</button></>}
      </p>
      {!sel && <>
        <div className="chip-row mt-4" role="group" aria-label="Learning path">
          {PATHS.map(p => <button key={p} onClick={() => setPath(p)} aria-pressed={path === p} className={`px-chip px-3 py-2 text-[12px] ${path === p ? 'px-gold' : 'px-soft'}`}>{p}</button>)}
        </div>
        <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {list.map(l => (
            <article key={l.id} className="px-panel flex flex-col p-4 sm:p-5">
              <span className="flex items-start justify-between">
                <Piece color={l.piece[0]} type={l.piece[1]} className="h-11 w-11 sm:h-14 sm:w-14" />
                {done.includes(l.id)
                  ? <span className="px-chip px-green flex items-center gap-1 px-2.5 py-1 text-[12px]"><Check size={13} />Done</span>
                  : <span className="px-chip px-soft px-2.5 py-1 text-[12px]">{l.mins} min</span>}
              </span>
              <h2 className="font-pixel mt-2 text-[17px] uppercase">{l.title}</h2>
              <p className="text-[13px] font-extrabold uppercase tracking-wider text-[var(--muted)]">{l.path} · {l.cat}</p>
              <p className="mt-1 line-clamp-3 flex-1 font-medium text-[var(--muted)]">{l.body}</p>
              <button onClick={() => open(l)} className="px-btn px-green mt-3 flex h-12 items-center justify-center text-[14px]">{done.includes(l.id) ? 'Review lesson' : 'Start lesson'}</button>
            </article>
          ))}
        </div>
      </>}
      {sel && (
        <div className="mt-4">
          <button onClick={() => setSel(null)} className="inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-[var(--accent)]"><ChevronLeft size={15} />All lessons</button>
          <div className="mt-2 grid gap-5 lg:mt-3 lg:grid-cols-[minmax(0,600px)_1fr] lg:gap-6">
            <div>
              <Board game={game} orientation="w" interactive={false} />
              <div className="mt-3 flex items-center gap-2">
                <button aria-label="Previous demo move" onClick={() => setPly(p => Math.max(0, p - 1))} className="px-chip px-soft flex h-12 w-12 items-center justify-center"><ChevronLeft size={18} /></button>
                <span className="font-mono text-xl">Demo {ply} / {sel.demo.length}{ply > 0 ? ` · ${sel.demo[ply - 1]}` : ''}</span>
                <button aria-label="Next demo move" onClick={() => setPly(p => Math.min(sel.demo.length, p + 1))} className="px-chip px-soft flex h-12 w-12 items-center justify-center"><ChevronRight size={18} /></button>
              </div>
              <div className="mt-2 h-4 border-[3px] border-[#171008] bg-black/25 p-[2px]"><div className="h-full bg-[#69b93e] transition-all" style={{ width: (sel.demo.length ? ply / sel.demo.length * 100 : 0) + '%' }} /></div>
            </div>
            <aside className="flex flex-col gap-3 sm:gap-4">
              <section className="px-panel p-4 sm:p-5">
                <p className="text-[13px] font-extrabold uppercase tracking-wider text-[var(--muted)]">{sel.path} · {sel.cat} · {sel.mins} min</p>
                <h2 className="font-castle mt-1 text-5xl leading-[0.9]">{sel.title}</h2>
                <p className="mt-2 font-medium leading-relaxed">{sel.body}</p>
              </section>
              <section className="px-panel p-4 sm:p-5">
                <p className="flex items-center gap-2 font-display text-[11px]"><PixelIcon name="book" className="h-6 w-6" />PRACTICE</p>
                <p className="mt-2 font-bold">{sel.quiz.q}</p>
                <div className="mt-2 grid gap-2">
                  {sel.quiz.options.map((o, i) => (
                    <button key={o} disabled={picked != null} onClick={() => { setPicked(i); i === sel.quiz.a ? sfx.win() : sfx.lose() }}
                      className={`px-chip flex items-center gap-2 px-3 py-2.5 text-left text-[14px] ${picked != null && i === sel.quiz.a ? 'px-green' : picked === i ? 'px-red' : 'px-soft'}`}>
                      {picked != null && i === sel.quiz.a ? <Check size={15} /> : picked === i ? <X size={15} /> : null}{o}
                    </button>
                  ))}
                </div>
                {picked != null && <p className="mt-2 font-medium">{sel.quiz.why}</p>}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button onClick={complete} disabled={picked == null}><Check size={15} />{done.includes(sel.id) ? 'Completed ✓' : 'Complete lesson'}</Button>
                  {next ? <Button variant="blue" onClick={() => open(next)}>Next: {next.title}</Button>
                    : <Link to="/puzzles"><Button variant="blue" className="w-full">Train puzzles</Button></Link>}
                </div>
              </section>
            </aside>
          </div>
        </div>
      )}
    </div>
  )
}
