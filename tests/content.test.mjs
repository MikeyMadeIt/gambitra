// Gambitra content + engine tests. Run: npm test
// Validates every opening/lesson/puzzle line is legal with chess.js,
// checkmate puzzles really mate, and the built-in engine finds mate-in-1.
import assert from 'node:assert'
import { Chess } from 'chess.js'
import { OPENINGS, PUZZLE_SET, LESSONS } from '../src/lib/data.js'
import { bestMove } from '../src/lib/engine.js'

let checks = 0
for (const o of OPENINGS) {
  for (const line of [o.line, o.alt]) {
    const g = new Chess()
    for (const san of line) { g.move(san); checks++ }
  }
  assert.equal(o.notes.length, o.line.length, `${o.id} notes align with line`)
}
for (const p of PUZZLE_SET) {
  const g = new Chess(p.fen)
  for (const uci of p.sol) {
    g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); checks++
  }
  if (p.cat === 'Checkmate') assert.ok(g.isCheckmate(), `${p.id} ends in checkmate`)
}
for (const l of LESSONS) {
  const g = new Chess(l.fen)
  for (const san of l.demo) { g.move(san); checks++ }
  assert.ok(l.quiz.a >= 0 && l.quiz.a < l.quiz.options.length, `${l.id} quiz answer in range`)
}
// Engine finds back-rank mate in 1 at every level.
for (const level of ['club', 'master']) { // casual blunders by design
  const m = bestMove('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', level)
  assert.ok(m, `${level} returns a move`)
  const g = new Chess('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1')
  g.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' })
  assert.ok(g.isCheckmate(), `${level} finds mate in 1 (played ${m.from}-${m.to})`)
  checks++
}
console.log(`PASS ${checks} checks · ${OPENINGS.length} openings · ${PUZZLE_SET.length} puzzles · ${LESSONS.length} lessons`)
