import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
const Board3D = lazy(() => import('./Board3D.jsx'))
import Piece from './Piece.jsx'
import { usePrefs } from '../lib/prefs.js'
const FILES = 'abcdefgh'
const NAMES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }
// Custom Gambitra board: Cburnett SVG pieces, click-click + drag (2D), legal dots,
// last-move & check highlights, coordinates, optional CSS-3D tilt view.
export default function Board({ game, orientation = 'w', onMove, interactive = true, sizeClass = 'w-full max-w-[640px]', arrows = [], onSquare, force2d = false, movableColor = null, premove = null, onPremove = null }) {
  const { view, settings } = usePrefs()
  const is3d = !force2d && view === '3d'
  const [selected, setSelected] = useState(null)
  const [drag, setDrag] = useState(null)
  const [hoverSq, setHoverSq] = useState(null)
  const ownColor = movableColor || game.turn()
  const isPremoveTurn = ownColor !== game.turn()
  useEffect(() => { setSelected(null) }, [game.fen()])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setSelected(null); setDrag(null); onPremove?.(null) } }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [onPremove])
  const boardRef = useRef(null)
  const lastPointer = useRef(0)
  const board = game.board()
  const history = game.history({ verbose: true })
  const last = history[history.length - 1]
  const legal = useMemo(() => {
    if (!selected) return []
    if (!isPremoveTurn) return game.moves({ square: selected, verbose: true })
    try { const parts = game.fen().split(' '); parts[1] = ownColor; parts[3] = '-'
      return new Chess(parts.join(' ')).moves({ square: selected, verbose: true }) } catch { return [] }
  }, [game, selected, isPremoveTurn, ownColor])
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
    if (isPremoveTurn) {
      const ok = legal.some(m => m.to === to) || (() => { try { const parts = game.fen().split(' '); parts[1] = ownColor; parts[3] = '-'; return new Chess(parts.join(' ')).moves({ square: from, verbose: true }).some(m => m.to === to) } catch { return false } })()
      if (!ok) return false
      onPremove?.({ from, to, promotion: 'q' })
      setSelected(null); return true
    }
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
    if (piece && piece.color === ownColor) { setSelected(sq); if (!is3d) setDrag({ from: sq, x: e.clientX, y: e.clientY, moved: false }) }
    else setSelected(null)
  }
  function onPointerUp(e) {
    if (!drag) return
    const to = squareAt(e)
    if (to && to !== drag.from) tryMove(drag.from, to)
    else if (drag.moved && !to) setSelected(null) // dragged off-board cancels
    setDrag(null); setHoverSq(null)
  }
  return (
    <div className={`${sizeClass} mx-auto select-none`}>
     <div className="board-frame">
      <div ref={boardRef} role="group" aria-label={`Chessboard, ${game.turn() === 'w' ? 'White' : 'Black'} to move${game.inCheck() ? ', in check' : ''}`} onPointerUp={onPointerUp} onPointerMove={(e) => { if (!drag) return; setDrag(d => d && { ...d, x: e.clientX, y: e.clientY, moved: d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 }); setHoverSq(squareAt(e)) }}
        onContextMenu={(e) => { e.preventDefault(); setSelected(null); setDrag(null); onPremove?.(null) }}
        className="relative aspect-square w-full overflow-hidden border border-black/60 rounded-[6px]"
        style={{ touchAction: 'none' }}>
        <div className="grid h-full w-full grid-cols-8 grid-rows-8">
          {ranks.map((r, ri) => files.map((f, fi) => {
            const sq = FILES[f] + (8 - r)
            const piece = board[r][f]
            const light = (r + f) % 2 === 0
            const target = legal.find(m => m.to === sq)
            const bg = kingSq === sq ? '#b4504a' : premove && (premove.from === sq || premove.to === sq) ? 'color-mix(in srgb, #c9a227 62%, ' + (light ? 'var(--sq-light)' : 'var(--sq-dark)') + ')' : drag?.moved && hoverSq === sq ? 'color-mix(in srgb, #c9a227 55%, ' + (light ? 'var(--sq-light)' : 'var(--sq-dark)') + ')' : selected === sq ? 'color-mix(in srgb, #c9a227 58%, ' + (light ? 'var(--sq-light)' : 'var(--sq-dark)') + ')' : last && (last.from === sq || last.to === sq)
              ? `color-mix(in srgb, #c9a227 40%, ${light ? 'var(--sq-light)' : 'var(--sq-dark)'})`
              : light ? 'var(--sq-light)' : 'var(--sq-dark)'
            const coord = light ? 'var(--sq-dark)' : 'var(--sq-light)'
            return (
              <button key={sq} type="button" aria-pressed={selected === sq}
                aria-label={sq + (piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : ', empty') + (target ? ', legal move' : '')}
                onPointerDown={(e) => { lastPointer.current = Date.now(); onPointerDown(e, sq, piece) }}
                onClick={() => { if (Date.now() - lastPointer.current > 350) onPointerDown({ clientX: 0, clientY: 0 }, sq, piece) }}
                className="relative flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                style={{ background: bg }}>
                {settings?.coords !== false && fi === 0 && <span aria-hidden className="absolute left-[4%] top-[2%] text-[11px] font-extrabold leading-none sm:text-[12.5px]" style={{color:coord}}>{8-r}</span>}
                {settings?.coords !== false && ri === 7 && <span aria-hidden className="absolute bottom-[2%] right-[5%] font-pixel text-[11px] font-bold lowercase leading-none sm:text-[13px]" style={{color:coord}}>{FILES[f]}</span>}
                {settings?.legal !== false && target && !piece && <span className="absolute h-[27%] w-[27%] rounded-full bg-[#22301f]/45 ring-2 ring-white/25" />}
                {settings?.legal !== false && target && piece && <span className="absolute inset-[2%] rounded-full border-[5px] border-[#a03d3d]/85" />}
                {last?.captured && last.to === sq && <span key={history.length} aria-hidden className="capture-burst"><i /><i /><i /><i /><i /><i /></span>}
                {piece && !(drag?.moved && drag?.from === sq) && (() => {
                  const isLast = last && last.to === sq
                  const dx = isLast ? (files.indexOf(FILES.indexOf(last.from[0])) - fi) * 100 : 0
                  const dy = isLast ? (ranks.indexOf(8 - +last.from[1]) - ri) * 100 : 0
                  return <Piece key={isLast ? history.length : sq} color={piece.color} type={piece.type}
                    style={isLast && (dx || dy) ? { '--dx': dx + '%', '--dy': dy + '%' } : undefined}
                    className={`piece-img h-[99%] w-[99%] drop-shadow-[1px_2px_1px_rgba(0,0,0,.35)] ${isLast && (dx || dy) ? 'piece-slide' : ''} ${kingSq === sq ? 'king-shake' : ''}`} />
                })()}
              </button>
            )
          }))}
        </div>
        {premove && <span className="absolute left-2 top-2 z-10 rounded-full bg-[#c9a227] px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#241a05] shadow">Premove {premove.from}→{premove.to}</span>}
        {(arrows.length > 0 || premove) && (
          <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 8 8" aria-hidden>
            <defs><marker id="ah" markerWidth="0.45" markerHeight="0.45" refX="0.22" refY="0.22" orient="auto"><path d="M0,0 L0.45,0.22 L0,0.45 z" fill="#c9a227" /></marker></defs>
            {[...arrows, ...(premove ? [[premove.from, premove.to]] : [])].map(([a,b],i)=>{ const xy=(sq)=>{const f=files.indexOf(FILES.indexOf(sq[0]));const r=ranks.indexOf(8-+sq[1]);return [f+0.5,r+0.5]}; const [x1,y1]=xy(a),[x2,y2]=xy(b);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c9a227" strokeWidth="0.16" strokeOpacity="0.85" markerEnd="url(#ah)" /> })}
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
