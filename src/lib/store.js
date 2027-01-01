const KEY = 'gambitra_v1'
export function loadStore() {
  try { return { theme: 'dark', ...JSON.parse(localStorage.getItem(KEY) || '{}') } }
  catch { return { theme: 'dark' } }
}
export function saveStore(s) { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }
export function patchStore(patch){ const s=loadStore(); Object.assign(s, typeof patch==='function'?patch(s):patch); saveStore(s); return s }
// Personal records: only written when a profile exists (guest play is uncounted).
export function recordGame(rec){ const s=loadStore(); if(!s.profile) return false; s.games=[rec,...(s.games||[])].slice(0,100); saveStore(s); return true }
export function recordPuzzle(rec){ const s=loadStore(); if(!s.profile) return false; s.puzzleLog=[rec,...(s.puzzleLog||[])].slice(0,200); saveStore(s); return true }
export function toast(msg){ window.dispatchEvent(new CustomEvent('gambitra-toast',{detail:msg})) }
// Daily puzzles: verified mate-in-1 positions (solution SAN checked in QA script)
export const PUZZLES = [
  { fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', theme: 'Back-rank mate', hint: 'The king has no escape square. Use the open file.' },
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', theme: 'Scholar’s mate', hint: 'Queen and bishop both aim at f7.' },
  { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/3Q2K1 w - - 0 1', theme: 'Back-rank mate', hint: 'Your queen belongs on the eighth rank.' },
  { fen: '6k1/5ppp/8/8/8/8/8/2R3K1 w - - 0 1', theme: 'Back-rank mate', hint: 'The rook owns the c-file. The eighth rank is waiting.' },
  { fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', theme: 'Fool’s mate', hint: 'Black to move. The diagonal to the king is wide open.' },
  { fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1', theme: 'Queen mate', hint: 'Cornered king, queen nearby. Several mates — find one.' },
  { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/4R1K1 w - - 0 1', theme: 'Back-rank mate', hint: 'Pawn shield, open e-file. You know the rest.' },
]
export function dailyPuzzle() {
  const d = new Date(); const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()
  return { ...PUZZLES[seed % PUZZLES.length], id: seed % PUZZLES.length, date: d.toDateString() }
}
