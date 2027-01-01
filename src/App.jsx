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
  return (<footer className="pb-28 pt-6 lg:pb-8" style={{color:'var(--muted)'}}>
    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 text-[13px] font-semibold sm:px-6">
      <span className="flex items-center gap-2"><Piece color="b" type="n" className="h-6 w-6"/>Gambitra · Think beyond the move · Local-first</span>
      <span className="flex gap-4">{[['/about','About'],['/privacy','Privacy'],['/terms','Terms'],['/settings','Settings']].map(([to,l])=><Link key={to} to={to} className="py-2 hover:text-[var(--accent)]">{l}</Link>)}
      <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="py-2 hover:text-[var(--accent)]">GitHub</a></span>
    </div></footer>)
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
      <header className="fixed inset-x-0 top-0 z-30" style={{ background: 'color-mix(in srgb, var(--rail) 92%, transparent)', color: 'var(--rail-ink)', backdropFilter: 'blur(10px)' }}>
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-1.5 px-2.5 min-[420px]:gap-2 sm:px-5">
          <div><Brand small /></div>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {[['/play','Play'],['/puzzles','Puzzles'],['/openings','Openings'],['/academy','Academy'],['/analysis','Analyze'],['/library','Library']].map(([to,label])=>(
              <NavLink key={to} to={to} className={({isActive})=>`px-3.5 py-2.5 font-pixel text-[13px] uppercase transition ${isActive?'text-[var(--accent)]':'text-[var(--rail-muted)] hover:text-[var(--rail-ink)]'}`}>{label}</NavLink>))}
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
          </div>
        )}
      </header>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-[#69b93e] focus:px-4 focus:py-3 focus:font-pixel focus:text-white">Skip to content</a>
      <main id="main" className="pt-16"><div key={loc.pathname} className="page-in">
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
