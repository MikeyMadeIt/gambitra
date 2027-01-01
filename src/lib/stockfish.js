// Real Stockfish (stockfish.js 10.0.2, GPL-3.0) loaded as a Web Worker on
// demand — only when the user starts analysis. Self-hosted first
// (public/engine/stockfish.js, license in public/engine/Copying.txt) so it
// works offline via the service worker and never depends on a CDN; jsDelivr
// and unpkg remain fallbacks. Genuine Stockfish UCI, single-file asm.js build.
// Source: https://github.com/nmrugg/stockfish.js
const ENGINE_URLS = ['/engine/stockfish.js','https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js','https://unpkg.com/stockfish.js@10.0.2/stockfish.js']
let worker = null, readyPromise = null, listeners = new Set()
function ensureWorker(attempt = 0) {
  if (worker) return readyPromise
  if (ENGINE_URLS[attempt].startsWith('/')) worker = new Worker(ENGINE_URLS[attempt])
  else { const blob = new Blob([`importScripts(${JSON.stringify(ENGINE_URLS[attempt])});`], { type: 'text/javascript' }); worker = new Worker(URL.createObjectURL(blob)) }
  worker.onmessage = (e) => { const line = typeof e.data === 'string' ? e.data : ''; listeners.forEach(fn => fn(line)) }
  worker.onerror = () => { listeners.forEach(fn => fn('__error__')) }
  readyPromise = new Promise((resolve, reject) => {
    const to = setTimeout(() => { worker?.terminate(); worker = null; readyPromise = null; attempt + 1 < ENGINE_URLS.length ? ensureWorker(attempt + 1).then(resolve, reject) : reject(new Error('Stockfish load timed out')) }, 20000)
    const fn = (line) => {
      if (line === 'uciok') { clearTimeout(to); listeners.delete(fn); resolve() }
      if (line === '__error__') { clearTimeout(to); listeners.delete(fn); worker?.terminate(); worker = null; readyPromise = null; attempt + 1 < ENGINE_URLS.length ? ensureWorker(attempt + 1).then(resolve, reject) : reject(new Error('Stockfish failed to load')) }
    }
    listeners.add(fn)
    worker.postMessage('uci')
  })
  return readyPromise
}
export async function analyzeFen(fen, { depth = 12, onInfo, signal } = {}) {
  await ensureWorker()
  return new Promise((resolve, reject) => {
    let best = null, lastInfo = null
    const fn = (line) => {
      if (line.startsWith('info ') && line.includes(' pv ')) {
        const d = +(line.match(/ depth (\d+)/)?.[1] || 0)
        const cp = line.match(/ score cp (-?\d+)/), mate = line.match(/ score mate (-?\d+)/)
        const pv = line.split(' pv ')[1]?.trim().split(/\s+/) || []
        lastInfo = { depth: d, cp: cp ? +cp[1] : null, mate: mate ? +mate[1] : null, pv }
        onInfo?.(lastInfo)
      } else if (line.startsWith('bestmove')) {
        best = line.split(/\s+/)[1]
        cleanup(); resolve({ bestmove: best, info: lastInfo })
      } else if (line === '__error__') { cleanup(); reject(new Error('Engine error')) }
    }
    const onAbort = () => { try { worker.postMessage('stop') } catch {} cleanup(); reject(new DOMException('Aborted', 'AbortError')) }
    const cleanup = () => { listeners.delete(fn); signal?.removeEventListener('abort', onAbort) }
    listeners.add(fn)
    signal?.addEventListener('abort', onAbort)
    worker.postMessage('stop')
    worker.postMessage('position fen ' + fen)
    worker.postMessage('go depth ' + depth)
  })
}
export function stopEngine() { try { worker?.postMessage('stop') } catch {} }
// Convert engine score (side-to-move POV) to White POV centipawns; mate -> big value.
export function whiteCp(info, turn) {
  if (!info) return null
  let v = info.mate != null ? (info.mate > 0 ? 10000 - info.mate * 10 : -10000 - info.mate * 10) : info.cp
  if (v == null) return null
  return turn === 'w' ? v : -v
}
export function fmtEval(info, turn) {
  if (!info) return '—'
  if (info.mate != null) { const m = turn === 'w' ? info.mate : -info.mate; return (m > 0 ? '#' : '-#') + Math.abs(m) }
  if (info.cp == null) return '—'
  const v = whiteCp(info, turn) / 100
  return (v > 0 ? '+' : '') + v.toFixed(2)
}
export function classify(cpLoss) {
  if (cpLoss <= 10) return ['Best', 'px-green']
  if (cpLoss <= 30) return ['Excellent', 'px-green']
  if (cpLoss <= 60) return ['Good', 'px-blue']
  if (cpLoss <= 120) return ['Inaccuracy', 'px-orange']
  if (cpLoss <= 250) return ['Mistake', 'px-orange']
  return ['Blunder', 'px-red']
}
