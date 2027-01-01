import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { Home as HomeIcon, Swords, LineChart, BookOpen, Puzzle, GraduationCap, History, Library, BarChart3, Settings, Sun, Moon, Menu, X, Star, Lock, Box, Square, Check, LogIn, UserPlus, Globe, Bot, Users, ChevronRight } from 'lucide-react'
import Home from './pages/Home.jsx'
import Play from './pages/Play.jsx'
import { loadStore, saveStore } from './lib/store.js'
import { PrefsCtx, SCHEMES, GITHUB_URL } from './lib/prefs.js'
import Piece from './components/Piece.jsx'
import GithubIcon from './components/GithubIcon.jsx'
import { Button } from './components/ui.jsx'

const NAV = [
  ['/', 'wp', 'Home', null], ['/play', 'bn', 'Play', null],
  ['/analysis', 'wb', 'Analysis', 'P2'], ['/openings', 'br', 'Openings', 'P3'],
  ['/puzzles', 'wq', 'Puzzles', 'P4'], ['/academy', 'bk', 'Academy', 'P5'],
  ['/review', 'wn', 'Game Review', 'P6'], ['/library', 'wr', 'Library', 'P6'],
  ['/statistics', 'bq', 'Statistics', 'P6'], ['/settings', 'bp', 'Settings', null],
]
function Stub({ title, phase, blurb, gated }) {
  const { profile, openAuth } = React.useContext(PrefsCtx)
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-14 text-center lg:pb-16">
      <Piece color="b" type="n" className="bob mx-auto h-28 w-28" />
      <h1 className="font-castle mt-2 text-6xl">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">{blurb}</p>
      <p className="px-chip px-orange mt-4 inline-block px-4 py-1.5 text-[13px]">Arrives in {phase}</p>
      {gated && (
        <div className="px-panel mx-auto mt-6 max-w-md p-5 text-left">
          <p className="flex items-center gap-2 text-[15px] font-extrabold"><Lock size={17} className="text-[var(--accent)]" />Account required</p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--muted)]">
            {profile
              ? 'Your guest profile is saved, but this only counts and shows data for logged-in accounts. Real accounts arrive in Phase 7 (Supabase) — guest games stay uncounted until then.'
              : 'Guests play free, but stats, saved games, and analysis are only counted and shown for logged-in players. Real accounts arrive in Phase 7 (Supabase).'}
          </p>
          {!profile && <Button className="mt-4 w-full sm:w-auto" onClick={() => openAuth('signup')}><UserPlus size={16} />Sign up free</Button>}
        </div>
      )}
      <div className="mt-6"><Link to="/play"><Button size="lg">Play while you wait</Button></Link></div>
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
export function SchemePicker({ scheme, setScheme, dark, compact }) {
  return (
    <div>
      <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>Arena theme</p>
      <div className={`grid gap-1.5 ${compact ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'}`} role="group" aria-label="Color scheme">
        {SCHEMES.map(s => (
          <button key={s.id} onClick={() => setScheme(s.id)} aria-pressed={scheme === s.id}
            className={`flex items-center gap-2.5 border-[3px] px-2.5 py-2 text-left transition ${scheme === s.id ? 'border-[#171008] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[3px_3px_0_#171008]' : 'border-transparent opacity-80 hover:opacity-100'}`} style={{borderRadius:8}}>
            <span className="grid shrink-0 grid-cols-2 overflow-hidden ring-1 ring-black/20">
              <span className="h-3 w-3" style={{ background: s.sw[0] }} /><span className="h-3 w-3" style={{ background: s.sw[1] }} />
              <span className="h-3 w-3" style={{ background: s.sw[1] }} /><span className="h-3 w-3" style={{ background: s.sw[0] }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-extrabold leading-tight">{s.label}</span>
              {!compact && <span className={`block truncate text-[11px] font-semibold ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>{s.note}</span>}
            </span>
            <span className="h-3 w-3 shrink-0 " style={{ background: s.sw[2] }} />
            {scheme === s.id && <Check size={15} className="shrink-0" style={{ color: s.sw[2] }} />}
          </button>
        ))}
      </div>
    </div>
  )
}
function SettingsPage() {
  const { scheme, setScheme, view, setView, theme, toggleTheme, profile, openAuth } = React.useContext(PrefsCtx)
  const card = 'px-panel p-6 text-left'
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-10 lg:pb-16">
      <p className="text-xs font-extrabold uppercase tracking-[0.28em] text-[var(--accent)]">Settings</p>
      <h1 className="font-castle mt-1 text-6xl">Make the arena yours.</h1>
      <div className="mt-6 grid gap-4">
        <section className={card}><SchemePicker scheme={scheme} setScheme={setScheme} /></section>
        <div className="grid gap-4 sm:grid-cols-2">
          <section className={card}>
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--muted)]">Board view</p>
            <div className="grid grid-cols-2 gap-2">
              {[['2d', Square, '2D board'], ['3d', Box, '3D arena']].map(([v, Icon, label]) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
                  className={`flex items-center justify-center gap-2 px-3 py-3 font-pixel text-[14px] uppercase transition ${view === v ? 'px-chip px-gold' : 'px-chip px-soft'}`}>
                  <Icon size={16} />{label}</button>
              ))}
            </div>
            <button onClick={(e) => toggleTheme(e)} className="px-btn px-blue mt-3 flex w-full items-center justify-center gap-2 px-3 py-3 text-[14px]">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </section>
          <section className={card}>
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--muted)]">Account</p>
            {profile
              ? <><p className="text-lg font-extrabold">{profile.name}</p><p className="text-sm text-[var(--muted)]">Guest profile on this device — games are not counted yet. Stats, analysis, online play + cloud sync need a real account (Phase 7, Supabase).</p></>
              : <><p className="text-sm leading-relaxed text-[var(--muted)]">No account yet — guest games are uncounted. Create a guest profile now; real accounts (stats, analysis, online play) arrive in Phase 7.</p>
                <Button className="mt-3 w-full" onClick={() => openAuth('signup')}><UserPlus size={16} />Sign up</Button></>}
          </section>
        </div>
      </div>
      <p className="mt-4 text-sm text-[var(--muted)]">Sound, piece styles and data management arrive with later phases. Preferences save on this device.</p>
    </div>
  )
}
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
      <div className="page-in px-panel w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center bg-[var(--accent)]"><Piece color="b" type="n" className="h-9 w-9" /></span>
            <div><h2 className="font-castle text-4xl leading-[0.9]">{mode === 'signup' ? 'Join Gambitra' : 'Welcome back'}</h2>
            <p className="text-[13px] font-semibold text-[var(--muted)]">Think beyond the move.</p></div>
          </div>
          <button onClick={close} aria-label="Close" className="px-chip px-red flex h-10 w-10 items-center justify-center"><X size={17} /></button>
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
function Footer() {
  const col = (title, links) => (
    <div><p className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[var(--rail-muted)]">{title}</p>
      <ul className="space-y-1.5 text-sm">{links.map(([to, label]) => <li key={label}><Link to={to} className="font-semibold text-[var(--rail-ink)]/85 transition hover:text-[var(--accent)]">{label}</Link></li>)}</ul></div>
  )
  return (
    <footer className="relative overflow-hidden pb-24 pt-9 lg:pb-8" style={{ background: 'var(--rail)', color: 'var(--rail-ink)' }}>
      <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-5 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5"><span className="px-chip px-gold flex h-12 w-12 items-center justify-center"><Piece color="b" type="n" className="h-9 w-9" /></span><span className="font-castle text-4xl leading-[0.85]">Gambitra</span></p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--rail-muted)]">Think beyond the move. Play, learn, practice, and analyze chess — built to teach why a move is good.</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="px-btn px-orange mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-[14px]"><GithubIcon size={16} />Star on GitHub<Star size={14} /></a>
        </div>
        {col('Play', [['/play?mode=ai', 'Vs Computer'], ['/play?mode=online', 'Play Online'], ['/play?mode=local', 'Vs Friend'], ['/#daily', 'Daily puzzle']])}
        {col('Study', [['/analysis', 'Analysis Studio'], ['/openings', 'Openings'], ['/puzzles', 'Puzzles'], ['/academy', 'Academy']])}
      </div>
      <div className="relative mx-auto mt-7 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 pt-5 text-xs font-semibold text-[var(--rail-muted)]">
        <span>© 2027 Gambitra · Guest play is uncounted — stats need an account</span>
        <span>Pixel Staunton after Cburnett (BSD) · Stockfish in Phase 2</span>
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
  const [menu, setMenu] = useState(false)
  const [auth, setAuth] = useState(null)
  const loc = useLocation()
  useEffect(() => { setMenu(false) }, [loc.pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.scheme = scheme
    const s = loadStore(); s.theme = theme; s.scheme = scheme; s.view = view; s.profile = profile; saveStore(s)
  }, [theme, scheme, view, profile])
  function toggleTheme(e) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const x = e?.clientX ?? innerWidth - 40, y = e?.clientY ?? 40
    document.documentElement.style.setProperty('--vt-x', x + 'px')
    document.documentElement.style.setProperty('--vt-y', y + 'px')
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(() => setTheme(next))
    else setTheme(next)
  }
  const prefs = { scheme, setScheme, view, setView, theme, toggleTheme, profile, setProfile: setProfileState, openAuth: (m = 'signup') => setAuth(m) }
  const Brand = ({ small }) => (
    <Link to="/" className="flex items-center gap-2.5">
      <span className={`px-chip px-gold flex items-center justify-center ${small ? 'h-11 w-11' : 'h-12 w-12'}`}><Piece color="b" type="n" className={small ? 'h-9 w-9' : 'h-10 w-10'} /></span>
      <span className="leading-none">
        <span className={`font-castle block leading-[0.85] ${small ? 'text-[26px]' : 'text-[36px]'}`}>Gambitra</span>
        <span className={`block text-[9px] font-extrabold uppercase tracking-[0.22em] opacity-60 ${small ? 'hidden min-[420px]:block' : ''}`}>Think beyond the move</span>
      </span>
    </Link>
  )
  const NavList = () => (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {NAV.map(([to, pc, label, phase]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
          `group flex items-center gap-3 whitespace-nowrap px-3 py-2 font-pixel text-[15px] uppercase transition ${isActive ? 'px-bar px-green' : 'text-[var(--rail-muted)] hover:bg-white/[0.08] hover:text-[var(--rail-ink)]'}`} style={{borderRadius:8}}>
          <Piece color={pc[0]} type={pc[1]} className="h-7 w-7 shrink-0" /><span className="flex-1">{label}</span>
          {phase && <span className="px-badge px-1.5 py-px text-[15px] leading-none text-[#ffe08a]">{phase}</span>}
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
      <button onClick={() => setAuth('login')} className="px-btn px-blue h-11 whitespace-nowrap px-2.5 text-[12px] sm:px-5 sm:text-[13px]">Log In</button>
      <button onClick={() => setAuth('signup')} className="px-btn px-green h-11 whitespace-nowrap px-2.5 text-[12px] sm:px-5 sm:text-[13px]">Sign Up</button>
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
          <p className="px-1 text-[11px] font-semibold leading-relaxed text-[var(--rail-muted)]">Phase 1 · Home + Play.<br />Guest games uncounted — stats need an account.</p>
        </div>
      </aside>
      <header className="fixed inset-x-0 top-0 z-30 lg:left-60" style={{ background: 'color-mix(in srgb, var(--rail) 92%, transparent)', color: 'var(--rail-ink)', backdropFilter: 'blur(10px)' }}>
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-2 px-3 sm:px-5">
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
      <main className="pt-16 lg:pl-60"><div key={loc.pathname} className="page-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/settings" element={<SettingsPage />} />
          {Object.entries(STUBS).map(([path, [title, phase, blurb]]) => <Route key={path} path={path} element={<Stub title={title} phase={phase} blurb={blurb} gated={['/analysis','/review','/library','/statistics'].includes(path)} />} />)}
          <Route path="*" element={<Stub title="Off the board" phase="—" blurb="That square does not exist. Head back home." />} />
        </Routes>
        <Footer />
      </div></main>
      <nav className="fixed inset-x-3 bottom-3 z-30 lg:hidden" aria-label="Primary">
        <div className="grid grid-cols-5 items-end border-[3px] border-[#171008] p-1.5 shadow-[6px_6px_0_rgba(0,0,0,.45)]" style={{borderRadius:12,background:'var(--rail)',color:'var(--rail-ink)'}}>
          {[['/', 'wp', 'Home'], ['/puzzles', 'wq', 'Puzzles'], ['/play', 'bn', 'Play'], ['/academy', 'bk', 'Learn'], ['/settings', 'bp', 'More']].map(([to, pc, label], i) => i === 2 ? (
            <NavLink key={to} to={to} aria-label="Play" className="px-btn px-green relative -top-5 mx-auto flex h-16 w-16 items-center justify-center">
              <Piece color="w" type="n" className="h-12 w-12" />
            </NavLink>
          ) : (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-1.5 font-pixel text-[11px] uppercase transition ${isActive ? 'bg-white/[0.12] text-[#ffe08a]' : 'text-[var(--rail-muted)]'}`} style={{borderRadius:8}}>
              <Piece color={pc[0]} type={pc[1]} className="h-7 w-7" />{label}
            </NavLink>
          ))}
        </div>
      </nav>
      {auth && <AuthModal mode={auth} setMode={setAuth} close={() => setAuth(null)} profile={profile} setProfile={setProfileState} />}
    </div>
    </PrefsCtx.Provider>
  )
}
export default function App() { return <BrowserRouter><Shell /></BrowserRouter> }
