import { createContext, useContext } from 'react'
export const PrefsCtx = createContext({ scheme: 'volt', setScheme: () => {}, view: '2d', setView: () => {}, theme: 'dark', toggleTheme: () => {}, profile: null, setProfile: () => {}, openAuth: () => {}, settings:{}, setSettings:()=>{} })
export const usePrefs = () => useContext(PrefsCtx)
export const SCHEMES = [
  { id: 'volt', label: 'Arena Green', note: 'Charcoal + chess green', sw: ['#eeeed2', '#769656', '#81b64c'] },
  { id: 'ocean', label: 'Ocean', note: 'Navy + tide blue', sw: ['#dee3e6', '#7d94a8', '#38bdf8'] },
  { id: 'clay', label: 'Clay', note: 'Warm clay + amber', sw: ['#f2dfc2', '#c08a52', '#fb923c'] },
  { id: 'emerald', label: 'Emerald Hall', note: 'Deep green + mint', sw: ['#eef3e4', '#5d7d5a', '#34d399'] },
  { id: 'crimson', label: 'Crimson', note: 'Wine + coral', sw: ['#f3e2d8', '#9c4a3c', '#fb7185'] },
  { id: 'noir', label: 'Noir', note: 'Mono + bone', sw: ['#f0ead8', '#4a4238', '#e7e5e4'] },
]
export const GITHUB_URL = 'https://github.com/MikeyMadeIt/gambitra'
