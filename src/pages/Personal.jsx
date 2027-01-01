import { useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Trash2, Download, Upload, Sun, Moon, Box, Square, Volume2, VolumeX, Music } from 'lucide-react'
import Board from '../components/Board.jsx'
import Piece from '../components/Piece.jsx'
import PixelIcon from '../components/PixelIcon.jsx'
import { Button, Eyebrow, Segmented } from '../components/ui.jsx'
import { loadStore, patchStore, saveStore, toast } from '../lib/store.js'
import { usePrefs, SCHEMES } from '../lib/prefs.js'
import SchemePicker from '../components/SchemePicker.jsx'

export function Library() {
  const nav = useNavigate()
  const [q, setQ] = useState(''), [filter, setFilter] = useState('all'), [sort, setSort] = useState('new')
  const [note, setNote] = useState(''), [tick, setTick] = useState(0)
  const store = loadStore()
  const _g = store.games || [], _p = store.puzzleLog || []
  const _w = _g.filter(g => g.result === 'win').length
  let _streak = 0; for (const x of _p) { if (x.solved) _streak++; else break }
  const stats = [[_g.length,'Games'],[_g.length ? Math.round(_w/_g.length*100)+'%' : '—','Win rate'],[_p.filter(x=>x.solved).length,'Puzzles'],[_streak,'Streak'],[(store.lessonsDone||[]).length+'/16','Lessons']]
  const items = [...(store.library || []), ...(store.games || []).map(g => ({ ...g, kind: 'game', title: g.title || 'Played game' }))]
    .filter(x => (filter === 'all' || x.kind === filter) && (x.title || '').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === 'new' ? (b.date || 0) - (a.date || 0) : (a.title || '').localeCompare(b.title || ''))
  function remove(item) {
    patchStore(s => ({ library: (s.library || []).filter(x => x.id !== item.id) }))
    setTick(t => t + 1); toast('Removed')
  }
  return (
    <div className="mx-auto w-full max-w-[1180px] px-3.5 pb-28 pt-5 sm:px-5 sm:pt-6 lg:pb-16 lg:pt-10">
      <Eyebrow>Personal Library</Eyebrow>
      <h1 className="font-castle mt-1 text-[56px] leading-[0.85] sm:text-[72px]">Your Chess Collection</h1>
      <div className="stats-strip mt-5" aria-label="Your progress">
        {stats.map(([v,l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}
      </div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <label className="px-input flex h-12 flex-1 items-center gap-2 px-3"><Search size={18} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your collection…" className="w-full bg-transparent font-semibold outline-none" aria-label="Search library" /></label>
        <div className="md:w-72"><Segmented label="Sort" value={sort} onChange={setSort} options={[{ value: 'new', label: 'Newest' }, { value: 'az', label: 'A–Z' }]} /></div>
      </div>
      <div className="chip-row mt-3" role="group" aria-label="Library filter">
        {[['all','All'],['game','Saved games'],['position','Positions'],['opening','Openings'],['puzzle','Puzzles'],['note','Notes']].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} aria-pressed={filter === v} className={`px-chip px-3 py-2 text-[12px] ${filter === v ? 'px-gold' : 'px-soft'}`}>{l}</button>
        ))}
      </div>
      {items.length === 0 && (
        <div className="px-panel mt-5 p-5 text-center sm:mt-6 sm:p-8">
          <PixelIcon name="book" className="mx-auto h-16 w-16" />
          <p className="mt-2 font-bold">Nothing saved here yet.</p>
          <p className="font-medium text-[var(--muted)]">Save positions from Analysis, openings from the Explorer, or finish a game — everything saves locally, no account needed.</p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/analysis" className="w-full sm:w-auto"><Button className="w-full">Analysis Studio</Button></Link>
            <Link to="/openings" className="w-full sm:w-auto"><Button variant="blue" className="w-full">Opening Explorer</Button></Link>
          </div>
        </div>
      )}
      <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {items.map(item => (
          <article key={item.kind + item.id} className="px-panel flex flex-col p-4">
            <p className="text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">{item.kind} · {item.date ? new Date(item.date).toLocaleDateString() : ''}{item.result ? ` · ${item.result}` : ''}</p>
            <h2 className="font-pixel mt-1 text-[16px] uppercase">{item.title}</h2>
            {item.fen && <div className="pointer-events-none mx-auto my-2 w-40"><Board game={new Chess(item.fen)} interactive={false} force2d sizeClass="w-40" /></div>}
            {item.fen && <p className="break-all font-mono text-[14px] text-[var(--muted)]">{item.fen}</p>}
            {item.body && <p className="mt-1 flex-1 font-medium">{item.body}</p>}
            <div className="mt-3 flex gap-2">
              {item.kind === 'position' && <Button className="flex-1" onClick={() => { sessionStorage.setItem('gambitra_analysis_fen', item.fen); nav('/analysis') }}>Analyze</Button>}
              {item.kind === 'game' && item.pgn && <Button className="flex-1" onClick={() => { sessionStorage.setItem('gambitra_review_pgn', item.pgn); nav('/analysis?tab=review') }}>Review game</Button>}
              {item.kind === 'opening' && <Link to="/openings" className="flex-1"><Button className="w-full">Continue</Button></Link>}
              {item.id && <button aria-label="Delete item" onClick={() => remove(item)} className="px-chip px-red flex h-12 w-12 items-center justify-center"><Trash2 size={17} /></button>}
            </div>
          </article>
        ))}
      </div>
      <section className="px-panel mt-5 max-w-2xl p-4 sm:mt-6 sm:p-5">
        <p className="flex items-center gap-2 font-display text-[11px]"><PixelIcon name="book" className="h-6 w-6" />PERSONAL NOTE</p>
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Organize a chess idea… e.g. Always check back-rank before trading rooks."
          className="px-input mt-2 w-full px-3 py-2 font-semibold" aria-label="New note" />
        <Button className="mt-2 w-full sm:w-auto" disabled={!note.trim()} onClick={() => {
          patchStore(s => ({ library: [{ id: Date.now(), kind: 'note', title: note.trim().slice(0, 42), body: note.trim(), date: Date.now() }, ...(s.library || [])] }))
          setNote(''); setTick(t => t + 1); toast('Note saved')
        }}>Save note</Button>
      </section>
    </div>
  )
}

export function SettingsPage() {
  const { scheme, setScheme, view, setView, theme, toggleTheme, settings, setSettings } = usePrefs()
  const set = (k, v) => setSettings({ ...settings, [k]: v })
  const Toggle = ({ k, label, icon }) => (
    <button onClick={() => set(k, settings[k] === false ? true : false)} aria-pressed={settings[k] !== false}
      className={`px-chip flex h-12 items-center justify-center gap-2 px-3 text-[13px] ${settings[k] !== false ? 'px-green' : 'px-soft'}`}>{icon}{label}: {settings[k] !== false ? 'On' : 'Off'}</button>
  )
  return (
    <div className="mx-auto w-full max-w-3xl px-3.5 pb-28 pt-6 sm:px-4 sm:pt-10 lg:pb-16">
      <Eyebrow>Settings</Eyebrow>
      <h1 className="font-castle mt-1 text-6xl">Make the Arena Yours</h1>
      <div className="mt-5 grid gap-3 sm:mt-6 sm:gap-4">
        <section className="px-panel p-4 sm:p-6"><SchemePicker scheme={scheme} setScheme={setScheme} /></section>
        <section className="px-panel p-4 sm:p-6">
          <p className="mb-3 font-display text-[11px]">APPEARANCE & BOARD</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button onClick={e => toggleTheme(e)} className="px-btn px-blue flex h-12 items-center justify-center gap-2 text-[14px]">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
            <Segmented label="Board view" value={view} onChange={setView} options={[{ value: '2d', label: '2D', icon: <Square size={15} /> }, { value: '3d', label: '3D', icon: <Box size={15} /> }]} />
            <Toggle k="coords" label="Coordinates" />
            <Toggle k="legal" label="Legal dots" />
            <Toggle k="sound" label="Sound" icon={settings.sound === false ? <VolumeX size={15} /> : <Volume2 size={15} />} />
            <Toggle k="music" label="Music" icon={<Music size={15} />} />
            <Toggle k="motion" label="Animations" />
          </div>
        </section>
        <section className="px-panel p-4 sm:p-6">
          <p className="mb-3 font-display text-[11px]">GAMEPLAY DEFAULTS</p>
          <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Default difficulty</p>
          <Segmented label="Default difficulty" value={settings.level || 'club'} onChange={v => set('level', v)}
            options={[{ value: 'casual', label: 'Casual' }, { value: 'club', label: 'Club' }, { value: 'master', label: 'Master' }]} />
          <p className="mb-2 mt-4 text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Default clock (minutes)</p>
          <Segmented label="Default clock" value={settings.minutes ?? 10} onChange={v => set('minutes', v)}
            options={[0, 1, 3, 5, 10].map(m => ({ value: m, label: m === 0 ? 'None' : m + 'm' }))} />
          <p className="mb-2 mt-4 text-[12px] font-extrabold uppercase tracking-wider text-[var(--muted)]">Default colour</p>
          <Segmented label="Default colour" value={settings.color || 'w'} onChange={v => set('color', v)}
            options={[{ value: 'w', label: 'White' }, { value: 'random', label: 'Random' }, { value: 'b', label: 'Black' }]} />
        </section>
        <section className="px-panel p-4 sm:p-6">
          <p className="mb-3 font-display text-[11px]">DATA</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button variant="blue" onClick={() => {
              const blob = new Blob([JSON.stringify(loadStore(), null, 2)], { type: 'application/json' })
              const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gambitra-data.json'; a.click(); URL.revokeObjectURL(a.href)
            }}><Download size={15} />Export my data</Button>
            <label className="px-btn px-orange flex h-12 cursor-pointer items-center justify-center gap-2 text-[15px]"><Upload size={15} />Import data
              <input type="file" accept=".json" className="hidden" onChange={async e => {
                const f = e.target.files[0]; if (!f) return
                try { const data = JSON.parse(await f.text()); saveStore(data); toast('Data imported — reload to apply'); setTimeout(() => location.reload(), 600) }
                catch { toast('That file is not valid Gambitra data') }
              }} /></label>
            <Button variant="soft" onClick={() => {
              const games = loadStore().games || []
              const text = games.map(g => g.pgn || '').filter(Boolean).join('\n\n') || 'No saved games yet.'
              const blob = new Blob([text], { type: 'text/plain' }); const a = document.createElement('a')
              a.href = URL.createObjectURL(blob); a.download = 'gambitra-games.pgn'; a.click(); URL.revokeObjectURL(a.href)
            }}><Download size={15} />Export PGN collection</Button>
            <Button variant="danger" onClick={() => {
              if (confirm('Clear all Gambitra data on this device? This cannot be undone.')) { localStorage.removeItem('gambitra_v1'); toast('Local data cleared'); setTimeout(() => location.reload(), 600) }
            }}><Trash2 size={15} />Clear local data</Button>
          </div>
          <p className="mt-3 text-sm font-medium text-[var(--muted)]">Clearing local data removes everything Gambitra saved on this device.</p>
        </section>
      </div>
    </div>
  )
}
