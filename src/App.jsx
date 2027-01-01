import React, { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { Swords, Puzzle, Sun, Moon, Menu, X, Star, Bot, Users, ChevronRight, HardDrive } from 'lucide-react'
// Route-level code splitting: first load ships shell + home only; Play,
// Analysis (Stockfish UI), Study and Personal chunks load on demand.
const Home = lazy(() => import('./pages/Home.jsx'))
const Play = lazy(() => import('./pages/Play.jsx'))
const Analysis = lazy(() => import('./pages/Analysis.jsx'))
const Review = lazy(() => import('./pages/Analysis.jsx').then(m => ({ default: m.Review })))
const Openings = lazy(() => import('./pages/Study.jsx').then(m => ({ default: m.Openings })))
const Puzzles = lazy(() => import('./pages/Study.jsx').then(m => ({ default: m.Puzzles })))
const Academy = lazy(() => import('./pages/Study.jsx').then(m => ({ default: m.Academy })))
const Library = lazy(() => import('./pages/Personal.jsx').then(m => ({ default: m.Library })))
const Statistics = lazy(() => import('./pages/Personal.jsx').then(m => ({ default: m.Statistics })))
const SettingsPage = lazy(() => import('./pages/Personal.jsx').then(m => ({ default: m.SettingsPage })))
import { loadStore, saveStore } from './lib/store.js'
import { PrefsCtx, SCHEMES, GITHUB_URL } from './lib/prefs.js'
import Piece from './components/Piece.jsx'
import GithubIcon from './components/GithubIcon.jsx'
import { Button } from './components/ui.jsx'
import SchemePicker from './components/SchemePicker.jsx'

const NAV = [
  ['/', 'wp', 'Home'], ['/play', 'bn', 'Play'],
  ['/analysis', 'wb', 'Analysis'], ['/openings', 'br', 'Openings'],
  ['/puzzles', 'wq', 'Puzzles'], ['/academy', 'bk', 'Academy'],
  ['/review', 'wn', 'Game Review'], ['/library', 'wr', 'Library'],
  ['/statistics', 'bq', 'Statistics'], ['/settings', 'bp', 'Settings'],
]
function Legal({ title, body }) {
  return (<div className="mx-auto w-full max-w-2xl px-4 pb-28 pt-10 lg:pb-16 lg:pt-14">
    <Piece color="b" type="n" className="bob h-16 w-16 sm:h-24 sm:w-24" />
    <h1 className="font-castle mt-2 text-6xl">{title}</h1>
    <p className="mt-3 font-medium leading-relaxed text-[var(--muted)]">{body}</p>
    <Link to="/" className="block sm:inline-block"><Button size="lg" className="mt-5 w-full sm:w-auto">Back home</Button></Link>
  </div>)
}
function Footer() {
  const col = (title, links) => (
    <div><p className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[var(--rail-muted)]">{title}</p>
      <ul className="text-sm">{links.map(([to, label]) => <li key={label}><Link to={to} className="flex min-h-11 items-center font-semibold text-[var(--rail-ink)]/85 transition hover:text-[var(--accent)]">{label}</Link></li>)}</ul></div>
  )
  return (
    <footer className="relative overflow-hidden pb-24 pt-9 lg:pb-8" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>
      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-5 gap-y-7 px-4 sm:px-5 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="flex items-center gap-2.5"><span className="px-chip px-gold flex h-12 w-12 items-center justify-center"><Piece color="b" type="n" className="h-9 w-9" /></span><span className="font-castle text-4xl leading-[0.85]">Gambitra</span></p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--rail-muted)]">Think beyond the move. Play, learn, practice, and analyze chess — built to teach why a move is good.</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="px-btn px-orange mt-4 inline-flex min-h-12 items-center gap-2 px-4 py-2.5 text-[14px]"><GithubIcon size={16} />Star on GitHub<Star size={14} /></a>
        </div>
        {col('Play', [['/play?mode=ai', 'Vs Computer'], ['/play?mode=local', 'Vs Friend'], ['/#daily', 'Daily puzzle'], ['/statistics', 'Statistics']])}
        {col('Study', [['/analysis', 'Analysis Studio'], ['/openings', 'Openings'], ['/puzzles', 'Puzzles'], ['/academy', 'Academy'], ['/review', 'Game Review'], ['/library', 'Library'], ['/statistics', 'Statistics'], ['/about','About'], ['/privacy', 'Privacy'], ['/terms', 'Terms']])}
      </div>
      <div className="relative mx-auto mt-7 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 pt-5 text-xs font-semibold text-[var(--rail-muted)]">
        <span>© 2027 Gambitra · Local-first — your games and stats stay on this device</span>
        <span>Pixel Staunton after Cburnett (BSD) · Stockfish GPL-3.0 in Analysis</span>
      </div>
    </footer>
  )
}
function Shell() {
  const init = loadStore()
  const [theme, setTheme] = useState(init.theme || 'dark')
  const [scheme, setScheme] = useState(SCHEMES.some(s => s.id === init.scheme) ? init.scheme : 'volt')
  const [view, setView] = useState(init.view || '2d')
  const [settings, setSettings] = useState(init.settings || {})
  const [toastMsg, setToastMsg] = useState('')
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  useEffect(() => { setMenu(false); scrollTo(0,0) }, [loc.pathname])
  useEffect(() => { const fn = e => { setToastMsg(e.detail); setTimeout(() => setToastMsg(''), 2600) }; addEventListener('gambitra-toast', fn); return () => removeEventListener('gambitra-toast', fn) }, [])
  useEffect(() => { const fn = e => { if (e.key === 'Escape') setMenu(false) }; addEventListener('keydown', fn); return () => removeEventListener('keydown', fn) }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.scheme = scheme
    const s = loadStore(); s.theme = theme; s.scheme = scheme; s.view = view; delete s.profile; s.settings = settings; saveStore(s)
  }, [theme, scheme, view, settings])
  function toggleTheme(e) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 40
    document.documentElement.style.setProperty('--vt-x', x + 'px')
    document.documentElement.style.setProperty('--vt-y', y + 'px')
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(() => setTheme(next))
    else setTheme(next)
  }
  const prefs = { scheme, setScheme, view, setView, theme, toggleTheme, settings, setSettings }
  const Brand = ({ small }) => (
    <Link to="/" className="flex items-center gap-2.5">
      <span className={`px-chip px-gold flex items-center justify-center ${small ? 'h-11 w-11' : 'h-12 w-12'}`}><Piece color="b" type="n" className={small ? 'h-9 w-9' : 'h-10 w-10'} /></span>
      <span className="leading-none">
        <span className={`font-castle block leading-[0.85] ${small ? 'brand-word text-[26px]' : 'text-[36px]'}`}>Gambitra</span>
        <span className={`block text-[9px] font-extrabold uppercase tracking-[0.22em] opacity-60 ${small ? 'hidden min-[420px]:block' : ''}`}>Think beyond the move</span>
      </span>
    </Link>
  )
  const NavList = () => (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {NAV.map(([to, pc, label]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
          `group flex min-h-12 items-center gap-3 whitespace-nowrap px-3 py-2 font-pixel text-[15px] uppercase transition ${isActive ? 'px-bar px-green' : 'text-[var(--rail-muted)] hover:bg-white/[0.08] hover:text-[var(--rail-ink)]'}`} style={{borderRadius:8}}>
          <Piece color={pc[0]} type={pc[1]} className="h-7 w-7 shrink-0" /><span className="flex-1">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
  return (
    <PrefsCtx.Provider value={prefs}>
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col overflow-y-auto px-3.5 py-4 lg:flex" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>
        <div className="px-1.5"><Brand /></div>
        <Link to="/play" className="px-btn px-green mt-5 flex h-[54px] items-center justify-center gap-2 text-[17px]">
          <Swords size={18} />Play Chess
        </Link>
        <div className="mt-4"><NavList /></div>
        <div className="mt-5 border-t border-white/10 pt-4"><SchemePicker scheme={scheme} setScheme={setScheme} dark compact /></div>
        <div className="mt-auto space-y-3 pt-5">
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="px-btn px-dark flex items-center justify-center gap-2 px-3 py-2.5 text-[14px]"><GithubIcon size={16} />GitHub<Star size={14} /></a>
          <p className="px-1 text-[11px] font-semibold leading-relaxed text-[var(--rail-muted)]">Play · Analyze · Learn.<br />Local-first — no account, your data stays here.</p>
        </div>
      </aside>
      <header className="fixed inset-x-0 top-0 z-30 lg:left-60" style={{ background: 'color-mix(in srgb, var(--rail) 92%, transparent)', color: 'var(--rail-ink)', backdropFilter: 'blur(10px)' }}>
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-1.5 px-2.5 min-[420px]:gap-2 sm:px-5">
          <div className="lg:hidden"><Brand small /></div>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Quick">
            {[['/play?mode=ai', Bot, 'Vs Computer'], ['/play?mode=local', Users, 'Vs Friend'], ['/puzzles', Puzzle, 'Puzzles'], ['/academy', Users, 'Academy']].map(([to, Icon, label]) => (
              <Link key={label} to={to} className="flex items-center gap-1.5 px-3 py-2 font-pixel text-[13px] uppercase text-[var(--rail-muted)] transition hover:bg-white/[0.08] hover:text-[var(--rail-ink)]" style={{borderRadius:8}}><Icon size={16} />{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub" className="px-chip px-dark hidden h-11 w-11 items-center justify-center sm:flex"><GithubIcon size={18} /></a>
            <button onClick={toggleTheme} aria-label="Toggle dark theme" className="px-chip px-orange hidden h-11 w-11 items-center justify-center sm:flex">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <Link to="/play" className="px-btn px-green flex h-11 items-center gap-1.5 whitespace-nowrap px-3 text-[12px] sm:px-5 sm:text-[13px]"><Swords size={16} />Play</Link>
            <button onClick={() => setMenu(m => !m)} aria-label="Menu" aria-expanded={menu} className="px-chip px-orange flex h-11 w-10 shrink-0 items-center justify-center lg:hidden">{menu ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {menu && (
          <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 pb-5 pt-2 lg:hidden">
            <Link to="/play" className="px-btn px-green mb-3 flex h-[54px] items-center justify-center gap-2 text-[16px]"><Swords size={18} />Play Chess<ChevronRight size={16} /></Link>
            <NavList />
            <button onClick={toggleTheme} className="px-btn px-blue mt-3 flex w-full items-center justify-center gap-2 px-3 py-3 text-[14px]">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
            <div className="mt-4 border-t border-white/10 pt-4"><SchemePicker scheme={scheme} setScheme={setScheme} dark compact /></div>
          </div>
        )}
      </header>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-[#69b93e] focus:px-4 focus:py-3 focus:font-pixel focus:text-white">Skip to content</a>
      <main id="main" className="pt-16 lg:pl-60"><div key={loc.pathname} className="page-in">
        <Suspense fallback={<div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status" aria-label="Loading page"><Piece color="b" type="n" className="bob h-16 w-16" /><p className="font-pixel text-sm uppercase tracking-widest text-[var(--muted)]">Entering the hall…</p></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/openings" element={<Openings />} />
          <Route path="/puzzles" element={<Puzzles />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/review" element={<Review />} />
          <Route path="/library" element={<Library />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<Legal title="About Gambitra" body="Gambitra is a local-first pixel chess arena built to teach why a move is good — not just which move to play. Play the built-in engine or a friend, solve daily puzzles, explore 12 openings, learn in the Academy, and analyze any position with real Stockfish running in your browser. No account, no sign-up: your games, stats, streaks and library are saved on this device. Built in the open on GitHub." />} />
          <Route path="/privacy" element={<Legal title="Privacy" body="Gambitra is local-only. Your preferences, games, puzzle attempts, lessons and library items live in your browser localStorage on this device. Nothing is uploaded: there are no accounts, analytics, ads or tracking cookies. Stockfish analysis runs locally in your browser (engine file is self-hosted with Gambitra). Export a backup or clear everything anytime in Settings → Data." />} />
          <Route path="/terms" element={<Legal title="Terms" body="Gambitra is a free, local-first chess learning arena provided as-is. Your stats and saved data live on your device; export a backup in Settings if you want to keep them. Engine evaluations come from Stockfish (GPL-3.0) running in your browser and are guidance, not guarantees. Do not use engine assistance in rated games elsewhere. Pixel artwork is original or credited in the README." />} />
          <Route path="*" element={<Legal title="Off the board" body="That square does not exist. Head back home and choose a battle." />} />
        </Routes>
        </Suspense>
        <Footer />
      </div></main>
      <nav className="bottom-nav fixed inset-x-2.5 bottom-3 z-30 sm:inset-x-3 lg:hidden" aria-label="Primary">
        <div className="grid grid-cols-5 items-end border-[3px] border-[#171008] p-1.5 shadow-[6px_6px_0_rgba(0,0,0,.45)]" style={{borderRadius:12,background:'var(--rail)',color:'var(--rail-ink)'}}>
          {[['/', 'wp', 'Home'], ['/puzzles', 'wq', 'Puzzles'], ['/play', 'bn', 'Play'], ['/academy', 'bk', 'Learn'], ['/settings', 'bp', 'More']].map(([to, pc, label], i) => i === 2 ? (
            <NavLink key={to} to={to} aria-label="Play" className="px-btn px-green relative -top-4 mx-auto flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
              <Piece color="w" type="n" className="h-10 w-10 sm:h-12 sm:w-12" />
            </NavLink>
          ) : (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 font-pixel text-[11px] uppercase transition ${isActive ? 'bg-white/[0.12] text-[#ffe08a]' : 'text-[var(--rail-muted)]'}`} style={{borderRadius:8}}>
              <Piece color={pc[0]} type={pc[1]} className="h-7 w-7" />{label}
            </NavLink>
          ))}
        </div>
      </nav>
      {toastMsg && <div role="status" className="toast px-chip px-green fixed bottom-24 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 px-4 py-2.5 text-center text-[14px] lg:bottom-8">{toastMsg}</div>}
    </div>
    </PrefsCtx.Provider>
  )
}
export default function App() { return <BrowserRouter><Shell /></BrowserRouter> }
