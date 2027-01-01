import { createContext, useContext } from 'react'
export const PrefsCtx = createContext({ scheme: 'volt', setScheme: () => {}, view: '2d', setView: () => {}, theme: 'dark', toggleTheme: () => {}, profile: null, setProfile: () => {}, openAuth: () => {}, settings:{}, setSettings:()=>{} })
export const usePrefs = () => useContext(PrefsCtx)
export const SCHEMES = [
  { id: 'volt', label: 'Castle Gold', note: 'Olive hall + gold', sw: ['#eaeed2', '#739552', '#a3d635'] },
  { id: 'ocean', label: 'Ocean Keep', note: 'Navy + tide blue', sw: ['#dee3e6', '#7d94a8', '#38bdf8'] },
  { id: 'clay', label: 'Clay Tavern', note: 'Warm clay + amber', sw: ['#f2dfc2', '#c08a52', '#fb923c'] },
  { id: 'emerald', label: 'Emerald Hall', note: 'Deep green + mint', sw: ['#eef3e4', '#5d7d5a', '#34d399'] },
  { id: 'crimson', label: 'Crimson Court', note: 'Wine + coral', sw: ['#f3e2d8', '#9c4a3c', '#fb7185'] },
  { id: 'noir', label: 'Ivory Dungeon', note: 'Mono + bone', sw: ['#f0ead8', '#4a4238', '#e7e5e4'] },
]
export const GITHUB_URL = 'https://github.com/MikeyMadeIt/gambitra'
