import React, { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { Swords, Puzzle, Sun, Moon, Menu, X, Star, LogIn, UserPlus, Globe, Bot, Users, ChevronRight } from 'lucide-react'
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
function AuthModal({ mode, setMode, close, profile, setProfile }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const nav = useNavigate()
  function guest(e) {
    e.preventDefault()
    const n = name.trim()
    if (n.length < 3) { setErr('Pick a username with at least 3 characters.'); return }
    setProfile({ name: n, guest: true })
    close(); nav('/play?mode=online')
  }
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={mode === 'signup' ? 'Sign up' : 'Log in'} onClick={close}>
      <div className="auth-sheet page-in px-panel w-full max-w-md p-5 sm:p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center bg-[var(--accent)]"><Piece color="b" type="n" className="h-9 w-9" /></span>
            <div><h2 className="font-castle text-4xl leading-[0.9]">{mode === 'signup' ? 'Join Gambitra' : 'Welcome back'}</h2>
            <p className="text-[13px] font-semibold text-[var(--muted)]">Think beyond the move.</p></div>
          </div>
          <button onClick={close} aria-label="Close" className="px-chip px-red flex h-11 w-11 shrink-0 items-center justify-center"><X size={17} /></button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-1.5 border-[3px] border-[#171008] bg-black/25 p-1.5" style={{borderRadius:8}} role="group" aria-label="Auth mode">
          {[['signup', 'Sign up'], ['login', 'Log in']].map(([m, label]) => (
            <button key={m} onClick={() => { setMode(m); setErr('') }} aria-pressed={mode === m}
              className={`h-11 font-pixel text-[14px] uppercase ${mode === m ? 'px-chip px-gold' : 'text-[var(--muted)]'}`}>{label}</button>
          ))}
        </div>
        <form onSubmit={guest} className="mt-4 space-y-3">
          <label className="block"><span className="mb-1 block text-[13px] font-extrabold">Username</span>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. KnightRiderPH" autoComplete="username"
              className="px-input h-12 w-full px-3.5 font-semibold placeholder:text-[var(--muted)]" /></label>
          <label className="block"><span className="mb-1 block text-[13px] font-extrabold">Email <span className="font-semibold text-[var(--muted)]">(for Phase 7 accounts)</span></span>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@example.com" autoComplete="email"
              className="px-input h-12 w-full px-3.5 font-semibold placeholder:text-[var(--muted)]" /></label>
          {err && <p className="text-sm font-bold text-[#fb7185]" role="alert">{err}</p>}
          <Button type="submit" size="lg" className="w-full">{mode === 'signup' ? <><UserPlus size={18} />Create guest profile</> : <><LogIn size={18} />Continue as guest</>}</Button>
        </form>
        <p className="mt-4 border-[3px] border-[#171008] bg-black/20 px-4 py-3 text-[14px] font-semibold leading-relaxed text-[var(--muted)]" style={{borderRadius:8}}>
          Honest bit: real accounts, online matchmaking and cloud sync land in <strong className="text-[var(--ink)]">Phase 7 (Supabase)</strong>. Today this saves a guest profile on your device only — no password, nothing uploaded, and guest games are not counted until real accounts open.
        </p>
      </div>
    </div>
  )
}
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
        {col('Play', [['/play?mode=ai', 'Vs Computer'], ['/play?mode=online', 'Play Online'], ['/play?mode=local', 'Vs Friend'], ['/#daily', 'Daily puzzle']])}
        {col('Study', [['/analysis', 'Analysis Studio'], ['/openings', 'Openings'], ['/puzzles', 'Puzzles'], ['/academy', 'Academy'], ['/review', 'Game Review'], ['/library', 'Library'], ['/statistics', 'Statistics'], ['/about','About'], ['/privacy', 'Privacy'], ['/terms', 'Terms']])}
      </div>
      <div className="relative mx-auto mt-7 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 pt-5 text-xs font-semibold text-[var(--rail-muted)]">
        <span>© 2027 Gambitra · Guest play is uncounted — stats need an account</span>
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
  const [profile, setProfileState] = useState(init.profile || null)
  const [settings, setSettings] = useState(init.settings || {})
  const [toastMsg, setToastMsg] = useState('')
  const [menu, setMenu] = useState(false)
  const [auth, setAuth] = useState(null)
  const loc = useLocation()
  useEffect(() => { setMenu(false); scrollTo(0,0) }, [loc.pathname])
  useEffect(() => { const fn = e => { setToastMsg(e.detail); setTimeout(() => setToastMsg(''), 2600) }; addEventListener('gambitra-toast', fn); return () => removeEventListener('gambitra-toast', fn) }, [])
  useEffect(() => { const fn = e => { if (e.key === 'Escape') { setAuth(null); setMenu(false) } }; addEventListener('keydown', fn); return () => removeEventListener('keydown', fn) }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.scheme = scheme
    const s = loadStore(); s.theme = theme; s.scheme = scheme; s.view = view; s.profile = profile; s.settings = settings; saveStore(s)
  }, [theme, scheme, view, profile, settings])
  function toggleTheme(e) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 40
    document.documentElement.style.setProperty('--vt-x', x + 'px')
    document.documentElement.style.setProperty('--vt-y', y + 'px')
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(() => setTheme(next))
    else setTheme(next)
  }
  const prefs = { scheme, setScheme, view, setView, theme, toggleTheme, profile, setProfile: setProfileState, settings, setSettings, openAuth: (m = 'signup') => setAuth(m) }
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
  const AuthButtons = ({ compact }) => profile ? (
    <Link to="/settings" className="px-chip px-gold flex items-center gap-2.5 py-1.5 pl-1.5 pr-4">
      <span className="flex h-8 w-8 items-center justify-center border-2 border-[#171008] bg-[#69b93e] font-pixel text-sm text-white">{profile.name.slice(0, 1).toUpperCase()}</span>
      <span className="max-w-[110px] truncate text-sm font-extrabold">{profile.name}</span>
    </Link>
  ) : (
    <div className="flex items-center gap-2">
      <button onClick={() => setAuth('login')} className="px-btn px-blue h-11 whitespace-nowrap px-2 text-[11px] min-[420px]:px-3 min-[420px]:text-[12px] sm:px-5 sm:text-[13px]">Log In</button>
      <button onClick={() => setAuth('signup')} className="px-btn px-green h-11 whitespace-nowrap px-2 text-[11px] min-[420px]:px-3 min-[420px]:text-[12px] sm:px-5 sm:text-[13px]">Sign Up</button>
    </div>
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
          <p className="px-1 text-[11px] font-semibold leading-relaxed text-[var(--rail-muted)]">Play · Analyze · Learn.<br />Guest games uncounted — stats need a profile.</p>
        </div>
      </aside>
      <header className="fixed inset-x-0 top-0 z-30 lg:left-60" style={{ background: 'color-mix(in srgb, var(--rail) 92%, transparent)', color: 'var(--rail-ink)', backdropFilter: 'blur(10px)' }}>
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-1.5 px-2.5 min-[420px]:gap-2 sm:px-5">
          <div className="lg:hidden"><Brand small /></div>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Quick">
            {[['/play?mode=ai', Bot, 'Vs Computer'], ['/play?mode=online', Globe, 'Online'], ['/play?mode=local', Users, 'Vs Friend'], ['/puzzles', Puzzle, 'Puzzles']].map(([to, Icon, label]) => (
              <Link key={label} to={to} className="flex items-center gap-1.5 px-3 py-2 font-pixel text-[13px] uppercase text-[var(--rail-muted)] transition hover:bg-white/[0.08] hover:text-[var(--rail-ink)]" style={{borderRadius:8}}><Icon size={16} />{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub" className="px-chip px-dark hidden h-11 w-11 items-center justify-center sm:flex"><GithubIcon size={18} /></a>
            <button onClick={toggleTheme} aria-label="Toggle dark theme" className="px-chip px-orange hidden h-11 w-11 items-center justify-center sm:flex">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <AuthButtons />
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
          <Route path="/about" element={<Legal title="About Gambitra" body="Gambitra is a pixel chess arena built to teach why a move is good — not just which move to play. Play the built-in engine or a friend, solve daily puzzles, explore 12 openings, learn in the Academy, and analyze any position with real Stockfish running locally in your browser. Guest play is free and uncounted; stats, saved games and cloud sync arrive with real accounts in Phase 7. Built in the open on GitHub." />} />
          <Route path="/privacy" element={<Legal title="Privacy" body="Gambitra stores your guest profile, preferences, and — only when a profile exists — games, puzzle attempts, lessons and library items in your browser localStorage on this device. Nothing is uploaded: there are no accounts, analytics, ads or tracking cookies today. Stockfish analysis runs locally in your browser (engine file is self-hosted with Gambitra). Clear everything anytime in Settings → Data. Real accounts (Phase 7, Supabase) will update this page before launch." />} />
          <Route path="/terms" element={<Legal title="Terms" body="Gambitra is a free chess learning arena provided as-is. Guest play is uncounted; stats and saved data require a profile and live on your device until cloud accounts arrive. Engine evaluations come from Stockfish (GPL-3.0) running in your browser and are guidance, not guarantees. Do not use engine assistance in rated games elsewhere. Pixel artwork is original or credited in the README." />} />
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
      {auth && <AuthModal mode={auth} setMode={setAuth} close={() => setAuth(null)} profile={profile} setProfile={setProfileState} />}
    </div>
    </PrefsCtx.Provider>
  )
}
export default function App() { return <BrowserRouter><Shell /></BrowserRouter> }
