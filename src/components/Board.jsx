import { useMemo, useRef, useState } from 'react'
import Piece from './Piece.jsx'
import { usePrefs } from '../lib/prefs.js'
const FILES = 'abcdefgh'
// Custom Gambitra board: Cburnett SVG pieces, click-click + drag (2D), legal dots,
// last-move & check highlights, coordinates, optional CSS-3D tilt view.
export default function Board({ game, orientation = 'w', onMove, interactive = true, sizeClass = 'w-full max-w-[560px]' }) {
  const { view } = usePrefs()
  const is3d = view === '3d'
  const [selected, setSelected] = useState(null)
  const [drag, setDrag] = useState(null)
  const boardRef = useRef(null)
  const board = game.board()
  const history = game.history({ verbose: true })
  const last = history[history.length - 1]
  const legal = useMemo(() => selected ? game.moves({ square: selected, verbose: true }) : [], [game, selected])
  const kingSq = useMemo(() => {
    if (!game.inCheck()) return null
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = board[r][f]; if (p?.type === 'k' && p.color === game.turn()) return p.square }
    return null
  }, [game, board])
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
  return (
    <div className={`${sizeClass} mx-auto select-none ${is3d ? 'board3d-wrap py-6' : ''}`}>
      <div ref={boardRef} onPointerUp={onPointerUp} onPointerMove={(e) => drag && setDrag(d => d && { ...d, x: e.clientX, y: e.clientY })}
        className={`relative aspect-square w-full rounded-xl border-4 shadow-[0_24px_60px_rgba(0,0,0,.5)] ${is3d ? 'board3d' : 'board-flat overflow-hidden'}`}
        style={{ touchAction: 'none', borderColor: 'var(--rail)' }}>
        <div className="grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-[8px]">
          {ranks.map(r => files.map(f => {
            const sq = FILES[f] + (8 - r)
            const piece = board[r][f]
            const light = (r + f) % 2 === 0
            const target = legal.find(m => m.to === sq)
            const bg = kingSq === sq ? '#b23a2e' : selected === sq ? 'var(--accent-2)' : last && (last.from === sq || last.to === sq)
              ? `color-mix(in srgb, var(--accent) 45%, ${light ? 'var(--sq-light)' : 'var(--sq-dark)'})`
              : light ? 'var(--sq-light)' : 'var(--sq-dark)'
            return (
              <button key={sq} type="button" aria-label={sq + (piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : '')}
                onPointerDown={(e) => onPointerDown(e, sq, piece)}
                className="relative flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                style={{ background: bg }}>
                {f === files[0] && <span className="absolute left-0.5 top-0.5 text-[10px] font-bold" style={{ color: light ? 'var(--sq-dark)' : 'var(--sq-light)' }}>{8 - r}</span>}
                {r === ranks[7] && <span className="absolute bottom-0.5 right-1 text-[10px] font-bold" style={{ color: light ? 'var(--sq-dark)' : 'var(--sq-light)' }}>{FILES[f]}</span>}
                {target && !piece && <span className="absolute h-[26%] w-[26%] rounded-full bg-black/35" />}
                {target && piece && <span className="absolute inset-[3%] rounded-full border-4 border-black/45" />}
                {piece && !(drag?.from === sq) && <Piece color={piece.color} type={piece.type} className="piece-img h-[88%] w-[88%] drop-shadow-[0_3px_3px_rgba(0,0,0,.35)]" />}
              </button>
            )
          }))}
        </div>
        {drag && (() => { const p = game.get(drag.from); const rect = boardRef.current?.getBoundingClientRect(); if (!p || !rect) return null
          const s = rect.width / 8
          return <Piece color={p.color} type={p.type} className="absolute z-10 drop-shadow-[0_10px_10px_rgba(0,0,0,.5)]"
            style={{ left: drag.x - rect.left - s / 2, top: drag.y - rect.top - s / 2, width: s, height: s }} /> })()}
      </div>
    </div>
  )
}
