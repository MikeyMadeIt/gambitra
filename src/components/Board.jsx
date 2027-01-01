import { Suspense, lazy, useMemo, useRef, useState } from 'react'
const Board3D = lazy(() => import('./Board3D.jsx'))
import Piece from './Piece.jsx'
import { usePrefs } from '../lib/prefs.js'
const FILES = 'abcdefgh'
const NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }
// Custom Gambitra board: Cburnett SVG pieces, click-click + drag (2D), legal dots,
// last-move & check highlights, coordinates, optional CSS-3D tilt view.
export default function Board({ game, orientation = 'w', onMove, interactive = true, sizeClass = 'w-full max-w-[640px]', arrows = [], onSquare, force2d = false }) {
  const { view, settings } = usePrefs()
  const is3d = !force2d && view === '3d'
  const [selected, setSelected] = useState(null)
  const [drag, setDrag] = useState(null)
  const boardRef = useRef(null)
  const lastPointer = useRef(0)
  const board = game.board()
  const history = game.history({ verbose: true })
  const last = history[history.length - 1]
  const legal = useMemo(() => selected ? game.moves({ square: selected, verbose: true }) : [], [game, selected])
  const kingSq = useMemo(() => {
    if (!game.inCheck()) return null
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = board[r][f]; if (p?.type === 'k' && p.color === game.turn()) return p.square }
    return null
  }, [game, board])
  if (is3d) return (
    <Suspense fallback={<div className={`${sizeClass} mx-auto flex aspect-square items-center justify-center text-sm font-bold`} style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>Carving the pieces…</div>}>
      <Board3D game={game} orientation={orientation} onMove={onMove} interactive={interactive} sizeClass={sizeClass} />
    </Suspense>
  )
  const ranks = orientation === 'w' ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0]
  const files = orientation === 'w' ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0]
  function tryMove(from, to) {
    const cand = game.moves({ square: from, verbose: true }).filter(m => m.to === to)
    if (!cand.length) return false
    const promo = cand.find(m => m.promotion)
    onMove?.({ from, to, promotion: promo ? 'q' : undefined, needsPromo: !!promo })
    setSelected(null); return true
  }
  function squareAt(e) {
    const el = boardRef.current; if (!el) return null
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return null
    return FILES[files[Math.floor(x * 8)]] + (8 - ranks[Math.floor(y * 8)])
  }
  function onPointerDown(e, sq, piece) {
    if (onSquare) { onSquare(sq); return }
    if (!interactive) return
    if (selected && sq !== selected && tryMove(selected, sq)) return
    if (piece && piece.color === game.turn()) { setSelected(sq); if (!is3d) setDrag({ from: sq, x: e.clientX, y: e.clientY }) }
    else setSelected(null)
  }
  function onPointerUp(e) {
    if (!drag) return
    const to = squareAt(e)
    if (to && to !== drag.from) tryMove(drag.from, to)
    setDrag(null)
  }
  const coordRanks = orientation==='w' ? [8,7,6,5,4,3,2,1] : [1,2,3,4,5,6,7,8]
  const coordFiles = orientation==='w' ? 'abcdefgh' : 'hgfedcba'
  return (
    <div className={`${sizeClass} mx-auto select-none`}>
     <div className="board-frame">
      {settings?.coords !== false && <div aria-hidden className="coord-ranks absolute left-0 top-[26px] bottom-[8px] flex w-[26px] flex-col">
        {coordRanks.map(n=><span key={n} className="flex flex-1 items-center justify-center font-mono text-lg leading-none text-[#f6ecd2]">{n}</span>)}
      </div>}
      {settings?.coords !== false && <div aria-hidden className="coord-files absolute left-[26px] right-[8px] top-0 flex h-[26px]">
        {[...coordFiles].map(c=><span key={c} className="flex flex-1 items-center justify-center font-mono text-lg uppercase leading-none text-[#f6ecd2]">{c}</span>)}
      </div>}
      <div ref={boardRef} role="group" aria-label={`Chessboard, ${game.turn() === 'w' ? 'White' : 'Black'} to move${game.inCheck() ? ', in check' : ''}`} onPointerUp={onPointerUp} onPointerMove={(e) => drag && setDrag(d => d && { ...d, x: e.clientX, y: e.clientY })}
        className="relative aspect-square w-full overflow-hidden border-[3px] border-[#2b140b]"
        style={{ touchAction: 'none' }}>
        <div className="grid h-full w-full grid-cols-8 grid-rows-8">
          {ranks.map((r, ri) => files.map((f, fi) => {
            const sq = FILES[f] + (8 - r)
            const piece = board[r][f]
            const light = (r + f) % 2 === 0
            const target = legal.find(m => m.to === sq)
            const bg = kingSq === sq ? '#c0453a' : selected === sq ? 'var(--accent-2)' : last && (last.from === sq || last.to === sq)
              ? `color-mix(in srgb, var(--accent) 42%, ${light ? 'var(--sq-light)' : 'var(--sq-dark)'})`
              : light ? 'var(--sq-light)' : 'var(--sq-dark)'
            const coord = light ? 'var(--sq-dark)' : 'var(--sq-light)'
            return (
              <button key={sq} type="button" aria-pressed={selected === sq}
                aria-label={sq + (piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : ', empty') + (target ? ', legal move' : '')}
                onPointerDown={(e) => { lastPointer.current = Date.now(); onPointerDown(e, sq, piece) }}
                onClick={() => { if (Date.now() - lastPointer.current > 350) onPointerDown({ clientX: 0, clientY: 0 }, sq, piece) }}
                className="relative flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                style={{ background: bg }}>
                {settings?.legal !== false && target && !piece && <span className="absolute h-[26%] w-[26%] border-[3px] border-[#171008] bg-[#ffe08a]/90" />}
                {settings?.legal !== false && target && piece && <span className="absolute inset-[3%] border-4 border-[#d93a2b]" />}
                {last?.captured && last.to === sq && <span key={history.length} aria-hidden className="capture-burst"><i /><i /><i /><i /><i /><i /></span>}
                {piece && !(drag?.from === sq) && <Piece color={piece.color} type={piece.type} className={`piece-img h-[99%] w-[99%] drop-shadow-[2px_2px_0_rgba(0,0,0,.28)] ${last && last.to === sq ? 'piece-pop' : ''} ${kingSq === sq ? 'king-shake' : ''}`} />}
              </button>
            )
          }))}
        </div>
        {arrows.length > 0 && (
          <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 8 8" aria-hidden>
            <defs><marker id="ah" markerWidth="0.45" markerHeight="0.45" refX="0.22" refY="0.22" orient="auto"><path d="M0,0 L0.45,0.22 L0,0.45 z" fill="#69b93e" /></marker></defs>
            {arrows.map(([a,b],i)=>{ const xy=(sq)=>{const f=files.indexOf(FILES.indexOf(sq[0]));const r=ranks.indexOf(8-+sq[1]);return [f+0.5,r+0.5]}; const [x1,y1]=xy(a),[x2,y2]=xy(b);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#69b93e" strokeWidth="0.16" strokeOpacity="0.85" markerEnd="url(#ah)" /> })}
          </svg>)}
        {drag && (() => { const p = game.get(drag.from); const rect = boardRef.current?.getBoundingClientRect(); if (!p || !rect) return null
          const s = rect.width / 8
          return <Piece color={p.color} type={p.type} className="absolute z-10 drop-shadow-[0_6px_6px_rgba(0,0,0,.3)]"
            style={{ left: drag.x - rect.left - s / 2, top: drag.y - rect.top - s / 2, width: s, height: s }} /> })()}
      </div>
     </div>
    </div>
  )
}
