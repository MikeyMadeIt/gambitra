import lk from '../assets/pieces/lk.svg'; import lq from '../assets/pieces/lq.svg'; import lr from '../assets/pieces/lr.svg'
import lb from '../assets/pieces/lb.svg'; import ln from '../assets/pieces/ln.svg'; import lp from '../assets/pieces/lp.svg'
import dk from '../assets/pieces/dk.svg'; import dq from '../assets/pieces/dq.svg'; import dr from '../assets/pieces/dr.svg'
import db from '../assets/pieces/db.svg'; import dn from '../assets/pieces/dn.svg'; import dp from '../assets/pieces/dp.svg'
// Cburnett Staunton set by Colin M.L. Burnett (Wikimedia Commons), used under BSD 3-clause. See README credits.
const SRC = { wk: lk, wq: lq, wr: lr, wb: lb, wn: ln, wp: lp, bk: dk, bq: dq, br: dr, bb: db, bn: dn, bp: dp }
export default function Piece({ color, type, className = '', style }) {
  return <img src={SRC[color + type]} alt="" draggable={false} className={`pointer-events-none select-none ${className}`} style={style} />
}
