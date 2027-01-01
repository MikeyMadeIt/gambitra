import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Link, useSearchParams } from 'react-router-dom'
import { Play, Square, RotateCcw, FlipVertical2, Copy, Download, Upload, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Save, ArrowRight } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import PixelIcon from '../components/PixelIcon.jsx'
import { Button, Eyebrow, Segmented } from '../components/ui.jsx'
import { analyzeFen, stopEngine, fmtEval, whiteCp, classify } from '../lib/stockfish.js'
import { loadStore, patchStore, toast } from '../lib/store.js'
import { usePrefs } from '../lib/prefs.js'

export function parseGame(pgn) {
  const g = new Chess()
  try { g.loadPgn(pgn) } catch { return null }
  const hist = g.history({ verbose: true })
  const fens = [new Chess().fen()]
  const replay = new Chess()
  // rebuild from start fen if headers had one
  const startFen = g.header?.().FEN
  if (startFen) { try { replay.load(startFen); fens[0] = startFen } catch {} }
  for (const m of hist) { replay.move({ from: m.from, to: m.to, promotion: m.promotion }); fens.push(replay.fen()) }
  return { hist, fens, headers: g.header?.() || {} }
}
export function EvalBar({ cp }) {
  const pct = cp == null ? 50 : Math.max(2, Math.min(98, 50 + 50 * (2 / (1 + Math.exp(-cp / 350)) - 1)))
  return (
    <div className="eval-bar relative h-8 w-full shrink-0 overflow-hidden border-[3px] border-[#171008] bg-[#2b1d12] sm:h-full sm:min-h-40 sm:w-7" role="img" aria-label={cp == null ? 'No evaluation yet' : `White advantage ${(cp / 100).toFixed(2)}`}>
      <div className="eval-fill absolute bottom-0 left-0 bg-[#f7ecd0] transition-all duration-500" style={{ '--pct': pct + '%' }} />
      <span className="eval-b absolute font-mono text-[13px] leading-none text-[#f7ecd0]">B</span>
      <span className="eval-w absolute font-mono text-[13px] leading-none text-[#2b1d12]">W</span>
    </div>
  )
}
function sanOf(fen, uci) {
  if (!uci || uci.length < 4) return uci || '—'
  const g = new Chess(fen)
  try { return g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }).san } catch { return uci }
}
function pvSan(fen, pv) {
  const g = new Chess(fen), out = []
  for (const u of (pv || []).slice(0, 8)) {
    try { out.push(g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }).san) } catch { break }
  }
  return out.join(' ')
}

function PositionAnalysis() {
  const [params] = useSearchParams()
  const [fen, setFen] = useState(() => params.get('fen') || sessionStorage.getItem('gambitra_analysis_fen') || new Chess().fen())
  const [hist, setHist] = useState([]) // SAN list from startFen
  const [startFen, setStartFen] = useState(fen)
  const [ply, setPly] = useState(0)
  const [orientation, setOrientation] = useState('w')
  const [depth, setDepth] = useState(12)
  const [info, setInfo] = useState(null)
  const [best, setBest] = useState(null)
  const [running, setRunning] = useState(false)
  const [err, setErr] = useState('')
  const [io, setIo] = useState('')
  const [arrowMode, setArrowMode] = useState(false)
  const [arrows, setArrows] = useState([])
  const [arrowFrom, setArrowFrom] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [brush, setBrush] = useState('wq')
  const abortRef = useRef(null)

  const fens = useMemo(() => {
    const g = new Chess(startFen), out = [startFen]
    for (const san of hist) { try { g.move(san) } catch { break } out.push(g.fen()) }
    return out
  }, [startFen, hist])
  const curFen = fens[Math.min(ply, fens.length - 1)]
  const game = useMemo(() => new Chess(curFen), [curFen])

  useEffect(() => { setInfo(null); setBest(null) }, [curFen])
  async function run() {
    setRunning(true); setErr('')
    const ctl = new AbortController(); abortRef.current = ctl
    try {
      const r = await analyzeFen(curFen, { depth, signal: ctl.signal, onInfo: setInfo })
      setBest(r.bestmove); if (r.info) setInfo(r.info)
    } catch (e) { if (e.name !== 'AbortError') setErr('Stockfish could not load (network?). Check connection and retry — no fake eval shown.') }
    setRunning(false)
  }
  function stop() { abortRef.current?.abort(); stopEngine(); setRunning(false) }
  function onMove(m) {
    const g = new Chess(curFen)
    let mv; try { mv = g.move({ ...m, promotion: m.promotion || 'q' }) } catch { return }
    const next = [...hist.slice(0, ply), mv.san]
    setHist(next); setPly(next.length)
  }
  function loadFen(f) {
    try { new Chess(f) } catch { setErr('That FEN is not a legal position.'); return }
    setStartFen(f); setHist([]); setPly(0); setArrows([]); setErr(''); toast('Position loaded')
  }
  function loadPgn(p) {
    const parsed = parseGame(p)
    if (!parsed) { setErr('Could not parse that PGN.'); return }
    setStartFen(parsed.fens[0]); setHist(parsed.hist.map(m => m.san)); setPly(parsed.hist.length); setErr(''); toast('PGN loaded')
  }
  function pgnText() {
    const g = new Chess(startFen)
    if (startFen !== new Chess().fen()) { g.setHeader?.('FEN', startFen); g.setHeader?.('SetUp', '1') }
    for (const san of hist) { try { g.move(san) } catch { break } }
    return g.pgn()
  }
  function onSquare(sq) {
    if (editMode) {
      const g = new Chess(curFen)
      if (brush === 'erase') g.remove(sq)
      else g.put({ type: brush[1], color: brush[0] }, sq)
      const parts = g.fen().split(' '); parts[2] = '-'; parts[3] = '-'
      const nf = parts.join(' ')
      try { new Chess(nf) } catch { setErr('Editor: position needs both kings and no pawns on rank 1/8.'); return }
      setErr(''); setStartFen(nf); setHist([]); setPly(0); return
    }
    if (!arrowFrom) setArrowFrom(sq)
    else { if (arrowFrom !== sq) setArrows(a => [...a, [arrowFrom, sq]]); setArrowFrom(null) }
  }
  function savePosition() {
    patchStore(s => ({ library: [{ id: Date.now(), kind: 'position', title: 'Position ' + new Date().toLocaleDateString(), fen: curFen, date: Date.now() }, ...(s.library || [])] }))
    toast('Saved to Library')
  }
  const cp = info ? whiteCp(info, game.turn()) : null
  const bestArrow = best ? [[best.slice(0, 2), best.slice(2, 4)]] : []
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Analysis Studio · Stockfish</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Ask the Engine Why</h1>
      <p className="mt-1 max-w-xl text-[15px] font-medium text-[var(--muted)]">Real Stockfish (GPL-3.0) runs in your browser when you press Analyze. No fabricated scores — if it cannot load, we say so.</p>
      <div className="mt-5 grid gap-5 sm:mt-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
          <EvalBar cp={cp} />
          <div className="min-w-0 flex-1 lg:w-[600px]">
            <Board game={game} orientation={orientation} onMove={onMove} interactive={!editMode && !arrowMode}
              arrows={[...arrows, ...bestArrow]} onSquare={(editMode || arrowMode) ? onSquare : undefined} />
            <div className="mt-3 grid grid-cols-4 items-center gap-2 [&>button]:min-h-12 sm:flex sm:flex-wrap">
              <button aria-label="Start" onClick={() => setPly(0)} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronsLeft size={18} /></button>
              <button aria-label="Previous move" onClick={() => setPly(p => Math.max(0, p - 1))} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronLeft size={18} /></button>
              <button aria-label="Next move" onClick={() => setPly(p => Math.min(hist.length, p + 1))} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronRight size={18} /></button>
              <button aria-label="End" onClick={() => setPly(hist.length)} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronsRight size={18} /></button>
              <button onClick={() => setOrientation(o => o === 'w' ? 'b' : 'w')} className="px-chip px-blue flex h-12 flex-1 items-center justify-center gap-1 px-2 text-[12px] sm:flex-none sm:px-3 sm:text-[13px]"><FlipVertical2 size={15} />Flip</button>
              <button onClick={() => { setArrowMode(a => !a); setEditMode(false) }} aria-pressed={arrowMode} className={`px-chip flex h-12 flex-1 items-center justify-center gap-1 px-2 text-[12px] sm:flex-none sm:px-3 sm:text-[13px] ${arrowMode ? 'px-gold' : 'px-soft'}`}><ArrowRight size={15} />Arrows</button>
              {arrows.length > 0 && <button onClick={() => setArrows([])} className="px-chip px-red flex h-12 flex-1 items-center justify-center gap-1 px-2 text-[12px] sm:flex-none sm:px-3 sm:text-[13px]"><Trash2 size={14} />Clear</button>}
              <button onClick={() => { setEditMode(e => !e); setArrowMode(false) }} aria-pressed={editMode} className={`px-chip flex h-12 flex-1 items-center justify-center px-2 text-[12px] sm:flex-none sm:px-3 sm:text-[13px] ${editMode ? 'px-gold' : 'px-soft'}`}>Edit</button>
            </div>
            {arrowMode && <p className="mt-2 text-sm font-semibold text-[var(--muted)]">{arrowFrom ? `Arrow from ${arrowFrom} — tap the target square.` : 'Tap a start square, then a target square.'}</p>}
            {editMode && (
              <div className="px-panel mt-3 p-3">
                <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Place pieces, then tap squares</p>
                <div className="flex flex-wrap gap-1.5">
                  {['wk','wq','wr','wb','wn','wp','bk','bq','br','bb','bn','bp'].map(pc => (
                    <button key={pc} onClick={() => setBrush(pc)} aria-pressed={brush === pc} aria-label={`Place ${pc}`}
                      className={`flex h-12 w-12 items-center justify-center ${brush === pc ? 'px-chip px-gold' : 'px-chip px-soft'}`}>
                      <Piece color={pc[0]} type={pc[1]} className="h-10 w-10" /></button>
                  ))}
                  <button onClick={() => setBrush('erase')} aria-pressed={brush === 'erase'} className={`px-chip flex h-12 items-center px-3 text-[13px] ${brush === 'erase' ? 'px-red' : 'px-soft'}`}>Erase</button>
                  <button onClick={() => loadFen(new Chess().fen())} className="px-chip px-soft flex h-12 items-center px-3 text-[13px]">Start pos</button>
                  <button onClick={() => loadFen('8/8/8/8/8/8/8/4K2k w - - 0 1')} className="px-chip px-soft flex h-12 items-center px-3 text-[13px]">Clear board</button>
                </div>
              </div>
            )}
          </div>
        </div>
        <aside className="flex min-w-0 flex-col gap-3 sm:gap-4">
          <section className="px-panel p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <PixelIcon name="gem" className="h-10 w-10" />
              <div>
                <p className="font-display text-[11px]">STOCKFISH {running ? '· THINKING' : info ? `· DEPTH ${info.depth}` : ''}</p>
                <p className="font-mono text-4xl leading-none">{fmtEval(info, game.turn())}<span className="ml-2 text-lg text-[var(--muted)]">{game.turn() === 'w' ? 'White' : 'Black'} to move</span></p>
              </div>
            </div>
            {best && <p className="mt-3 text-[15px] font-semibold">Best: <strong>{sanOf(curFen, best)}</strong>{info?.pv?.length > 1 && <span className="text-[var(--muted)]"> · {pvSan(curFen, info.pv)}</span>}</p>}
            {running && <div className="mt-3 h-4 border-[3px] border-[#171008] bg-black/25 p-[2px]"><div className="boot-fill h-full bg-[#69b93e]" style={{ animation: 'boot-bar 2s steps(16) infinite' }} /></div>}
            {err && <p className="mt-3 text-sm font-bold text-[#e5484d]" role="alert">{err}</p>}
            <p className="mb-2 mt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">Engine depth</p>
            <Segmented label="Depth" value={depth} onChange={setDepth} options={[{ value: 8, label: 'Fast 8' }, { value: 12, label: '12' }, { value: 16, label: 'Deep 16' }]} />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button onClick={run} disabled={running}><Play size={16} />{running ? 'Analyzing…' : 'Analyze'}</Button>
              <Button variant="danger" onClick={stop} disabled={!running}><Square size={15} />Stop</Button>
              <Button variant="blue" onClick={() => loadFen(new Chess().fen())}><RotateCcw size={15} />New</Button>
              <Button variant="orange" onClick={savePosition}><Save size={15} />Save</Button>
            </div>
          </section>
          <section className="px-panel p-4 sm:p-5">
            <p className="font-display text-[11px]">MOVES</p>
            {hist.length === 0 ? <p className="mt-2 text-sm font-semibold text-[var(--muted)]">Play moves on the board, or import a PGN below.</p> : (
              <div className="mt-2 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
                {hist.map((san, i) => (
                  <button key={i} onClick={() => setPly(i + 1)} aria-pressed={ply === i + 1}
                    className={`px-chip flex min-h-11 items-center px-3 py-1 text-[13px] ${ply === i + 1 ? 'px-gold' : 'px-soft'}`}>
                    {i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{san}</button>
                ))}
              </div>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="soft" onClick={() => { setHist(hist.slice(0, Math.max(0, ply - 1))); setPly(p => Math.max(0, p - 1)) }} disabled={!ply}>Undo</Button>
              <Link to="/analysis?tab=review"><Button variant="blue" className="w-full">Game review</Button></Link>
            </div>
          </section>
          <section className="px-panel p-4 sm:p-5">
            <p className="font-display text-[11px]">IMPORT / EXPORT</p>
            <textarea value={io} onChange={e => setIo(e.target.value)} rows={4} placeholder="Paste FEN or PGN here…"
              className="px-input mt-2 w-full px-3 py-2 font-mono text-[17px]" aria-label="FEN or PGN input" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button variant="blue" onClick={() => io.includes('/') && !io.includes('1.') ? loadFen(io.trim()) : loadPgn(io)}><Upload size={15} />Import</Button>
              <label className="px-btn px-orange flex h-12 cursor-pointer items-center justify-center gap-2 text-[15px]">
                <Upload size={15} />PGN file
                <input type="file" accept=".pgn,.txt" className="hidden" onChange={async e => { const f = e.target.files[0]; if (f) loadPgn(await f.text()) }} />
              </label>
              <Button variant="soft" onClick={() => { navigator.clipboard?.writeText(curFen); toast('FEN copied') }}><Copy size={15} />Copy FEN</Button>
              <Button variant="soft" onClick={() => {
                const blob = new Blob([pgnText()], { type: 'text/plain' }); const a = document.createElement('a')
                a.href = URL.createObjectURL(blob); a.download = 'gambitra-analysis.pgn'; a.click(); URL.revokeObjectURL(a.href)
              }}><Download size={15} />Export PGN</Button>
            </div>
            <p className="mt-2 break-all font-mono text-[15px] text-[var(--muted)]">{curFen}</p>
          </section>
        </aside>
      </div>
    </div>
  )
}

export function Review() {
  const [pgn, setPgn] = useState(() => sessionStorage.getItem('gambitra_review_pgn') || '')
  const [parsed, setParsed] = useState(() => { const p = sessionStorage.getItem('gambitra_review_pgn'); return p ? parseGame(p) : null })
  const [ply, setPly] = useState(0)
  const [evals, setEvals] = useState([]) // white cp per fen index
  const [bests, setBests] = useState([])
  const [progress, setProgress] = useState(null)
  const [err, setErr] = useState('')
  const abortRef = useRef(null)
  const games = loadStore().games || []
  const curFen = parsed ? parsed.fens[Math.min(ply, parsed.fens.length - 1)] : new Chess().fen()
  const game = useMemo(() => new Chess(curFen), [curFen])

  function load(p) {
    const parsed2 = parseGame(p)
    if (!parsed2 || !parsed2.hist.length) { setErr('Could not parse that PGN — paste a full game.'); return }
    setParsed(parsed2); setPly(0); setEvals([]); setBests([]); setErr('')
  }
  async function reviewAll() {
    if (!parsed) return
    const ctl = new AbortController(); abortRef.current = ctl
    const ev = [], bs = []
    try {
      for (let i = 0; i < parsed.fens.length; i++) {
        setProgress([i, parsed.fens.length])
        const g = new Chess(parsed.fens[i])
        if (g.isCheckmate()) { ev.push(g.turn() === 'w' ? -10000 : 10000); bs.push(null); continue }
        if (g.isDraw() || g.isStalemate()) { ev.push(0); bs.push(null); continue }
        const r = await analyzeFen(parsed.fens[i], { depth: 10, signal: ctl.signal })
        ev.push(whiteCp(r.info, g.turn()) ?? 0); bs.push(r.bestmove)
        setEvals([...ev]); setBests([...bs])
      }
      toast('Review complete')
    } catch (e) { if (e.name !== 'AbortError') setErr('Stockfish could not load — no fake review shown. Check your connection and retry.') }
    setProgress(null)
  }
  const rows = parsed ? parsed.hist.map((m, i) => {
    const before = evals[i], after = evals[i + 1]
    let loss = null, label = null
    if (before != null && after != null) {
      loss = m.color === 'w' ? Math.max(0, before - after) : Math.max(0, after - before)
      label = classify(loss)
    }
    return { m, i, loss, label, best: bests[i] }
  }) : []
  const done = rows.filter(r => r.label)
  const counts = done.reduce((a, r) => (a[r.label[0]] = (a[r.label[0]] || 0) + 1, a), {})
  const accuracy = done.length ? Math.max(0, Math.min(100, 100 - done.reduce((s, r) => s + Math.min(r.loss, 400), 0) / done.length / 4)) : null
  const critical = [...done].sort((a, b) => b.loss - a.loss).slice(0, 3)
  const opening = parsed ? guessOpening(parsed.hist.map(m => m.san)) : null
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Game Review · Stockfish</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Learn From Every Move</h1>
      {!parsed && (
        <section className="px-panel mt-5 max-w-2xl p-4 sm:mt-6 sm:p-5">
          <p className="font-display text-[11px]">IMPORT A GAME</p>
          <textarea value={pgn} onChange={e => setPgn(e.target.value)} rows={5} placeholder="Paste PGN… e.g. 1. e4 e5 2. Nf3 Nc6 …"
            className="px-input mt-2 w-full px-3 py-2 font-mono text-[17px]" aria-label="PGN input" />
          {err && <p className="mt-2 text-sm font-bold text-[#e5484d]" role="alert">{err}</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button onClick={() => load(pgn)} className="flex-1">Start review</Button>
            <label className="px-btn px-orange flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 text-[15px]">
              <Upload size={15} />Upload PGN
              <input type="file" accept=".pgn,.txt" className="hidden" onChange={async e => { const f = e.target.files[0]; if (f) { const t = await f.text(); setPgn(t); load(t) } }} />
            </label>
            <Button variant="soft" className="flex-1" onClick={() => { const sample = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Nxc3 9. bxc3 Bxc3 10. Qb3 Bxa1 11. Bxf7+ Kf8 12. Bg5 Ne7 13. Ne5 Bxd4 14. Bg6 d5 15. Qf3+ Bf5 16. Bxf5 Bxe5 17. Be6+ Bf6 18. Bxf6 gxf6 19. Qxf6+ Ke8 20. Qf7#'; setPgn(sample); load(sample) }}>Sample game</Button>
          </div>
          {games.length > 0 && <>
            <p className="mb-2 mt-5 text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Your recent games</p>
            <div className="space-y-2">{games.slice(0, 5).map((g, i) => (
              <button key={i} onClick={() => g.pgn && load(g.pgn)} className="px-bar px-blue flex min-h-14 w-full items-center gap-3 px-3.5 py-2.5 text-left sm:px-4">
                <PixelIcon name="sword" className="h-7 w-7" /><span className="flex-1 font-semibold">{g.title || 'Game'} · {g.result}</span><span className="text-sm opacity-80">{new Date(g.date).toLocaleDateString()}</span>
              </button>))}</div>
          </>}
        </section>
      )}
      {parsed && (
        <div className="mt-5 grid gap-5 sm:mt-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
            <EvalBar cp={evals[ply] ?? null} />
            <div className="min-w-0 flex-1 lg:w-[580px]">
              <Board game={game} orientation="w" interactive={false} arrows={bests[ply] ? [[bests[ply].slice(0, 2), bests[ply].slice(2, 4)]] : []} />
              <div className="mt-3 flex flex-wrap gap-2 [&>button]:min-h-12">
                <button aria-label="Start" onClick={() => setPly(0)} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronsLeft size={18} /></button>
                <button aria-label="Previous" onClick={() => setPly(p => Math.max(0, p - 1))} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronLeft size={18} /></button>
                <button aria-label="Next" onClick={() => setPly(p => Math.min(parsed.hist.length, p + 1))} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronRight size={18} /></button>
                <button aria-label="End" onClick={() => setPly(parsed.hist.length)} className="px-chip px-soft flex h-12 min-w-12 flex-1 items-center justify-center sm:flex-none"><ChevronsRight size={18} /></button>
                <Button variant="soft" onClick={() => { setParsed(null); setEvals([]) }}>New review</Button>
              </div>
              {evals.length > 1 && (
                <svg viewBox={`0 0 ${Math.max(parsed.fens.length - 1, 1)} 100`} preserveAspectRatio="none" className="mt-4 h-24 w-full border-[3px] border-[#171008] bg-black/25" role="img" aria-label="Evaluation graph">
                  <line x1="0" y1="50" x2={parsed.fens.length} y2="50" stroke="#888" strokeWidth="0.7" />
                  <polyline fill="none" stroke="#69b93e" strokeWidth="1.6" vectorEffect="non-scaling-stroke"
                    points={evals.map((v, i) => `${i},${50 - Math.max(-48, Math.min(48, (v || 0) / 20))}`).join(' ')} />
                  {evals.map((v, i) => <circle key={i} cx={i} cy={50 - Math.max(-48, Math.min(48, (v || 0) / 20))} r="1.6" fill={i === ply ? '#e8b93e' : '#f7ecd0'} onClick={() => setPly(i)} className="cursor-pointer" />)}
                </svg>
              )}
            </div>
          </div>
          <aside className="flex min-w-0 flex-col gap-3 sm:gap-4">
            <section className="px-panel p-4 sm:p-5">
              <p className="font-display text-[11px]">PERFORMANCE REPORT</p>
              <p className="mt-1 text-sm font-semibold text-[var(--muted)]">
                {parsed.headers.White || 'White'} vs {parsed.headers.Black || 'Black'} · {parsed.headers.Result || '*'} · {parsed.hist.length} moves{opening ? ` · ${opening}` : ''}
              </p>
              {accuracy != null && <p className="mt-2 font-mono text-4xl leading-none">{accuracy.toFixed(0)}%<span className="ml-2 text-lg text-[var(--muted)]">move quality (engine-based)</span></p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['Best','Excellent','Good','Inaccuracy','Mistake','Blunder'].map(k => counts[k] ? <span key={k} className="px-chip px-soft px-2.5 py-1 text-[12px]">{k} × {counts[k]}</span> : null)}
              </div>
              {critical.length > 0 && <div className="mt-3 text-sm font-semibold">
                <p className="text-[var(--muted)]">Critical moments:</p>
                {critical.map(r => <button key={r.i} onClick={() => setPly(r.i)} className="mr-2 inline-flex min-h-11 items-center font-extrabold text-[var(--accent)] underline">{Math.floor(r.i / 2) + 1}{r.m.color === 'b' ? '…' : '.'} {r.m.san} (−{(r.loss / 100).toFixed(1)})</button>)}
                <p className="mt-2 text-[var(--muted)]">What went well: {counts.Best || 0} best moves found. Improve: check candidate moves before captures and checks — most big losses come from one-move tactics. Suggested: <Link className="font-extrabold text-[var(--accent)] underline" to="/puzzles">tactical puzzles</Link> + <Link className="font-extrabold text-[var(--accent)] underline" to="/academy">Academy tactics</Link>.</p>
              </div>}
              {err && <p className="mt-2 text-sm font-bold text-[#e5484d]" role="alert">{err}</p>}
              {progress && <div className="mt-3"><p className="text-sm font-bold">Analyzing position {progress[0] + 1} / {progress[1]}…</p>
                <div className="mt-1 h-4 border-[3px] border-[#171008] bg-black/25 p-[2px]"><div className="h-full bg-[#69b93e] transition-all" style={{ width: (progress[0] / progress[1] * 100) + '%' }} /></div></div>}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button onClick={reviewAll} disabled={!!progress}><Play size={15} />{evals.length ? 'Re-run review' : 'Run review'}</Button>
                <Button variant="danger" onClick={() => { abortRef.current?.abort(); stopEngine(); setProgress(null) }} disabled={!progress}>Stop</Button>
                <Button variant="orange" onClick={() => {
                                patchStore(s => ({ library: [{ id: Date.now(), kind: 'game', title: 'Reviewed game', pgn, result: parsed.headers.Result || '*', date: Date.now() }, ...(s.library || [])] }))
                  toast('Review saved to Library')
                }}><Save size={15} />Save review</Button>
                <Button variant="blue" onClick={() => { sessionStorage.setItem('gambitra_analysis_fen', curFen); location.href = '/analysis' }}>Analyze</Button>
              </div>
            </section>
            <section className="px-panel max-h-[380px] overflow-y-auto p-2.5 sm:max-h-[420px] sm:p-3">
              {rows.map(({ m, i, label, best }) => (
                <button key={i} onClick={() => setPly(i + 1)} aria-pressed={ply === i + 1}
                  className={`mb-1.5 flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left font-mono text-[19px] sm:text-[20px] leading-none text-white move-row ${m.color === 'w' ? 'bg-[#3a7bd5]' : 'bg-[#d94f4f]'} ${ply === i + 1 ? 'outline outline-[3px] outline-[#ffe08a]' : ''}`}>
                  <span className="text-[#ffe08a]">{Math.floor(i / 2) + 1}</span>
                  <Piece color={m.color} type={m.piece} className="h-6 w-6" />
                  <span>{m.san}</span>
                  {label && <span className={`px-chip ml-auto px-2 py-0.5 text-[11px] ${label[1]}`}>{label[0]}</span>}
                  {best && label && label[0] !== 'Best' && <span className="text-[15px] opacity-85">best {sanOf(parsed.fens[i], best)}</span>}
                </button>
              ))}
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}
function guessOpening(sans) {
  const s = sans.join(' ')
  const table = [['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'], ['e4 c5', 'Sicilian Defense'], ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez'],
    ['d4 d5 c4', 'Queen’s Gambit'], ['e4 e6', 'French Defense'], ['e4 c6', 'Caro-Kann Defense'],
    ['d4 d5 Bf4', 'London System'], ['d4 Nf6 c4 g6', 'King’s Indian Defense'], ['e4 e5', 'Open Game'], ['d4', 'Queen’s Pawn Game']]
  return table.find(([p]) => s.startsWith(p))?.[1] || null
}

export default function Analysis() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'review' ? 'review' : 'position'
  return (
    <div>
      <div className="mx-auto w-full max-w-[1180px] px-3.5 pt-5 sm:px-5 sm:pt-6 lg:pt-10">
        <div className="analysis-tabs" role="tablist" aria-label="Analysis mode">
          {[['position','Position'],['review','Game review']].map(([v,l]) => (
            <button key={v} role="tab" aria-selected={tab===v} onClick={() => setParams(v==='review' ? {tab:'review'} : {})}
              className={tab===v ? 'is-active' : ''}>{l}</button>
          ))}
        </div>
      </div>
      {tab === 'review' ? <Review /> : <PositionAnalysis />}
    </div>
  )
}
