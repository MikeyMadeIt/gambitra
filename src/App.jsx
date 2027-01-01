import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { Home as HomeIcon, Swords, LineChart, BookOpen, Puzzle, GraduationCap, History, Library, BarChart3, Settings, Sun, Moon, Menu, X, Star, Box, Square } from 'lucide-react'
import Home from './pages/Home.jsx'
import Play from './pages/Play.jsx'
import { loadStore, saveStore } from './lib/store.js'
import { PrefsCtx, SCHEMES, GITHUB_URL } from './lib/prefs.js'
import Piece from './components/Piece.jsx'
import GithubIcon from './components/GithubIcon.jsx'

const NAV = [
  ['/', HomeIcon, 'Home', null], ['/play', Swords, 'Play', null],
  ['/analysis', LineChart, 'Analysis Studio', 'Phase 2'], ['/openings', BookOpen, 'Openings', 'Phase 3'],
  ['/puzzles', Puzzle, 'Puzzles', 'Phase 4'], ['/academy', GraduationCap, 'Academy', 'Phase 5'],
  ['/review', History, 'Game Review', 'Phase 6'], ['/library', Library, 'Library', 'Phase 6'],
  ['/statistics', BarChart3, 'Statistics', 'Phase 6'], ['/settings', Settings, 'Settings', null],
]
function Stub({ title, phase, blurb }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-14 text-center lg:pb-16">
      <Piece color="b" type="n" className="mx-auto h-24 w-24 opacity-90" />
      <h1 className="mt-3 font-sans tracking-tight text-4xl font-bold">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">{blurb}</p>
      <p className="mt-4 inline-block rounded-md border px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--accent)]" style={{ borderColor: 'var(--accent)' }}>Arrives in {phase}</p>
      <div className="mt-6"><Link to="/play" className="rounded-md px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90" style={{ background: 'var(--accent)' }}>Play while you wait</Link></div>
    </div>
  )
}
const STUBS = {
  '/analysis': ['Analysis Studio', 'Phase 2', 'Stockfish engine analysis: eval bar, best moves, blunder / mistake / inaccuracy detection, opening identification, FEN & PGN import/export, arrows and saved positions.'],
  '/openings': ['Opening Explorer', 'Phase 3', 'Italian, Sicilian, Ruy Lopez, Queen’s Gambit, French, Caro-Kann, London, King’s Indian — variations, ideas, traps, pros and cons, move by move.'],
  '/puzzles': ['Tactical Puzzles', 'Phase 4', 'Mate in one and two, forks, pins, skewers, discovered attacks, deflection, endgames — hints, streaks, difficulty, daily challenges, accuracy.'],
  '/academy': ['Chess Academy', 'Phase 5', 'Fundamentals, coordinates, special moves, opening principles, tactical and mate patterns, positional play, endgames, notation — interactive lessons with progress.'],
  '/review': ['Game Review', 'Phase 6', 'Import a PGN, replay move by move, see mistakes and best alternatives, eval graph, critical positions, and a game summary you can save.'],
  '/library': ['Personal Library', 'Phase 6', 'Saved games, favorite openings, bookmarked positions, saved puzzles, your PGN collection and study notes — organized.'],
  '/statistics': ['Statistics', 'Phase 6', 'Wins, losses, draws, puzzle accuracy and streaks, performance over time, favorite openings, common mistakes, learning progress.'],
}
function SchemePicker({ scheme, setScheme, dark }) {
  return (
    <div>
      <p className={`mb-2 text-[10px] font-bold uppercase tracking-[0.2em] ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>Hall theme</p>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Color scheme">
        {SCHEMES.map(s => (
          <button key={s.id} onClick={() => setScheme(s.id)} aria-pressed={scheme === s.id} title={s.label}
            className={`overflow-hidden rounded border-2 transition ${scheme === s.id ? 'scale-105' : 'opacity-70 hover:opacity-100'}`}
            style={{ borderColor: scheme === s.id ? s.sw[2] : 'transparent' }}>
            <span className="grid grid-cols-2"><span className="h-3.5" style={{ background: s.sw[0] }} /><span className="h-3.5" style={{ background: s.sw[1] }} /><span className="h-3.5" style={{ background: s.sw[1] }} /><span className="h-3.5" style={{ background: s.sw[0] }} /></span>
          </button>
        ))}
      </div>
      <p className={`mt-1.5 text-[11px] font-semibold ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>{SCHEMES.find(s => s.id === scheme)?.label}</p>
    </div>
  )
}
function SettingsPage() {
  const { scheme, setScheme, view, setView, theme, toggleTheme } = React.useContext(PrefsCtx)
  const card = 'rounded-md border border-[var(--line)] bg-[var(--surface)] p-5 text-left'
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-10 lg:pb-16">
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-[var(--accent)]">Settings</p>
      <h1 className="mt-1 font-sans tracking-tight text-4xl font-bold">Dress the hall.</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className={card}><SchemePicker scheme={scheme} setScheme={setScheme} /></section>
        <section className={card}>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">Board view</p>
          <div className="grid grid-cols-2 gap-2">
            {[['2d', Square, '2D flat'], ['3d', Box, '3D hall']].map(([v, Icon, label]) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
                className={`flex items-center justify-center gap-2 rounded border px-3 py-2.5 text-sm font-semibold transition ${view === v ? 'text-white' : 'border-[var(--line)] hover:border-[var(--accent)]'}`}
                style={view === v ? { background: 'var(--accent)', borderColor: 'var(--accent)' } : {}}><Icon size={16} />{label}</button>
            ))}
          </div>
          <button onClick={(e) => toggleTheme(e)} className="mt-3 flex w-full items-center justify-center gap-2 rounded border border-[var(--line)] px-3 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light hall' : 'Dark hall'}
          </button>
        </section>
      </div>
      <p className="mt-4 text-sm text-[var(--muted)]">Sound, piece styles, account and data management arrive with later phases. Preferences save on this device.</p>
    </div>
  )
}
import React from 'react'
function Footer() {
  const col = (title, links) => (
    <div><p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--rail-muted)]">{title}</p>
      <ul className="space-y-1.5 text-sm">{links.map(([to, label]) => <li key={label}><Link to={to} className="text-[var(--rail-ink)]/85 transition hover:text-[var(--accent-2)]">{label}</Link></li>)}</ul></div>
  )
  return (
    <footer className="relative overflow-hidden pb-28 pt-12 lg:pb-10" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>
      <div className="checker-bg pointer-events-none absolute inset-x-0 top-0 h-10 opacity-60" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="flex items-center gap-2"><Piece color="w" type="n" className="h-11 w-11" /><span className="font-sans tracking-tight text-3xl font-bold tracking-wide">GAMBITRA</span></p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--rail-muted)]">Think beyond the move. An interactive chess hall for playing, learning, practicing, and analyzing — built to teach why a move is good.</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-bold text-[#171008] transition hover:brightness-110" style={{ background: 'var(--accent-2)' }}><GithubIcon size={16} />Star on GitHub<Star size={14} /></a>
        </div>
        {col('Play', [['/play', 'Vs Engine'], ['/play', 'Local 2-player'], ['/', 'Daily puzzle']])}
        {col('Study', [['/analysis', 'Analysis Studio'], ['/openings', 'Openings'], ['/puzzles', 'Puzzles'], ['/academy', 'Academy']])}
        <div>
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--rail-muted)]">The roadmap</p>
          <p className="text-sm leading-relaxed text-[var(--rail-ink)]/85">Phase 1 · Home + Play<br />Phase 2 · Stockfish Analysis<br />Phase 3–6 · Openings → Statistics<br />Phase 7 · Accounts + cloud sync</p>
        </div>
      </div>
      <div className="relative mx-auto mt-10 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 pt-5 text-xs text-[var(--rail-muted)]">
        <span>© 2027 Gambitra · Progress stays on your device</span>
        <span>Pieces: Cburnett set (BSD) · Engine: built-in, Stockfish in Phase 2</span>
      </div>
      <p aria-hidden className="pointer-events-none absolute -bottom-7 right-2 select-none font-sans tracking-tight text-[120px] font-bold leading-none text-white/[0.04]">♞</p>
    </footer>
  )
}
function Shell() {
  const init = loadStore()
  const [theme, setTheme] = useState(init.theme || 'dark')
  const [scheme, setScheme] = useState(init.scheme || 'walnut')
  const [view, setView] = useState(init.view || '2d')
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  useEffect(() => { setMenu(false) }, [loc.pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.scheme = scheme
    const s = loadStore(); s.theme = theme; s.scheme = scheme; s.view = view; saveStore(s)
  }, [theme, scheme, view])
  function toggleTheme(e) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 40
    document.documentElement.style.setProperty('--vt-x', x + 'px')
    document.documentElement.style.setProperty('--vt-y', y + 'px')
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(() => setTheme(next))
    else setTheme(next)
  }
  const prefs = { scheme, setScheme, view, setView, theme, toggleTheme }
  const Brand = () => (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-11 w-11 items-center justify-center rounded ring-1 ring-white/20" style={{ background: 'color-mix(in srgb, var(--accent) 22%, transparent)' }}><Piece color="w" type="n" className="h-9 w-9" /></span>
      <span className="leading-none">
        <span className="block font-sans tracking-tight text-[23px] font-bold tracking-wide">GAMBITRA</span>
        <span className="block text-[9px] font-bold uppercase tracking-[0.22em] opacity-70">Think beyond the move</span>
      </span>
    </Link>
  )
  const NavList = () => (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {NAV.map(([to, Icon, label, phase]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
          `group flex items-center gap-3 rounded px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'text-[#171008] shadow-[0_6px_18px_rgba(0,0,0,.35)]' : 'text-[var(--rail-muted)] hover:bg-white/[0.06] hover:text-[var(--rail-ink)]'}`}
          style={({ isActive }) => isActive ? { background: 'linear-gradient(120deg,var(--accent-2),var(--accent))' } : {}}>
          <Icon size={18} className="shrink-0 transition group-hover:-translate-y-px" /><span className="flex-1">{label}</span>
          {phase && <span className="rounded-md border border-current px-1.5 py-px text-[9px] font-bold uppercase tracking-wide opacity-70">{phase}</span>}
        </NavLink>
      ))}
    </nav>
  )
  const ThemeBtn = ({ className = '' }) => (
    <button onClick={toggleTheme} aria-label="Toggle dark theme" className={`flex h-10 w-10 items-center justify-center rounded border transition hover:rotate-12 ${className}`}>
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
  return (
    <PrefsCtx.Provider value={prefs}>
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-hidden px-4 py-5 lg:flex" style={{ background: 'linear-gradient(180deg,var(--rail),color-mix(in srgb,var(--rail) 82%,var(--accent) 18%))', color: 'var(--rail-ink)' }}>
        <div className="checker-bg pointer-events-none absolute inset-x-0 top-0 h-16 opacity-50" />
        <div className="relative"><Brand /></div>
        <div className="relative my-5 h-px bg-white/10" />
        <div className="relative"><NavList /></div>
        <div className="relative mt-6"><SchemePicker scheme={scheme} setScheme={setScheme} dark /></div>
        <div className="relative mt-auto space-y-3">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded border border-white/20 px-3 py-2.5 text-sm font-bold transition hover:border-[var(--accent-2)] hover:text-[var(--accent-2)]"><GithubIcon size={16} />GitHub<Star size={14} /></a>
          <p className="text-[11px] leading-relaxed text-[var(--rail-muted)]">Phase 1 · Home + Play.<br />Progress stays on this device.</p>
        </div>
        <Piece color="w" type="q" className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 opacity-[0.07]" />
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>
        <Brand />
        <div className="flex items-center gap-1.5">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub" className="flex h-10 w-10 items-center justify-center rounded border border-white/20"><GithubIcon size={18} /></a>
          <ThemeBtn className="border-white/20" />
          <button onClick={() => setMenu(m => !m)} aria-label="Menu" aria-expanded={menu} className="flex h-10 w-10 items-center justify-center rounded border border-white/20">{menu ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </header>
      {menu && <div className="px-4 py-3 lg:hidden" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}><NavList /><div className="mt-4"><SchemePicker scheme={scheme} setScheme={setScheme} dark /></div></div>}
      <ThemeBtn className="fixed right-5 top-5 z-30 hidden border-[var(--line)] bg-[var(--surface)] shadow-lg lg:flex" />
      <main className="lg:pl-64"><div key={loc.pathname} className="page-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/settings" element={<SettingsPage />} />
          {Object.entries(STUBS).map(([path, [title, phase, blurb]]) => <Route key={path} path={path} element={<Stub title={title} phase={phase} blurb={blurb} />} />)}
          <Route path="*" element={<Stub title="Off the board" phase="—" blurb="That square does not exist. Head back home." />} />
        </Routes>
        <Footer />
      </div></main>
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 items-end rounded-md p-1.5 shadow-[0_16px_40px_rgba(0,0,0,.45)] lg:hidden" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }} aria-label="Primary">
        {NAV.slice(0, 5).map(([to, Icon, label], i) => i === 1 ? (
          <NavLink key={to} to={to} aria-label="Play" className="relative -top-4 mx-auto flex h-14 w-14 flex-col items-center justify-center rounded-full text-[#171008] shadow-[0_10px_24px_rgba(0,0,0,.5)] ring-4 ring-[var(--bg)]" style={{ background: 'linear-gradient(140deg,var(--accent-2),var(--accent))' }}>
            <Piece color="b" type="n" className="h-9 w-9" />
          </NavLink>
        ) : (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded py-2 text-[10px] font-bold transition ${isActive ? 'text-[var(--accent-2)]' : 'text-[var(--rail-muted)]'}`}>
            <Icon size={19} />{label.split(' ')[0]}
          </NavLink>
        ))}
      </nav>
    </div>
    </PrefsCtx.Provider>
  )
}
export default function App() { return <BrowserRouter><Shell /></BrowserRouter> }
