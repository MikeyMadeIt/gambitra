import { createContext, useContext } from 'react'
export const PrefsCtx = createContext({ scheme: 'walnut', setScheme: () => {}, view: '2d', setView: () => {}, theme: 'dark', toggleTheme: () => {} })
export const usePrefs = () => useContext(PrefsCtx)
export const SCHEMES = [
  { id: 'walnut', label: 'Walnut Club', sw: ['#ecd9ae', '#8a5a33', '#c9a227'] },
  { id: 'emerald', label: 'Emerald Hall', sw: ['#eef3e4', '#5d7d5a', '#2e7d4f'] },
  { id: 'slate', label: 'Slate Arena', sw: ['#e8edf2', '#6b7f96', '#3d6ea5'] },
  { id: 'crimson', label: 'Crimson Gambit', sw: ['#f3e2d8', '#9c4a3c', '#b23a2e'] },
  { id: 'noir', label: 'Ivory Noir', sw: ['#f0ead8', '#4a4238', '#3a3a3a'] },
  { id: 'sandstone', label: 'Sandstone', sw: ['#f6e7cf', '#b07a45', '#b06a2c'] },
]
export const GITHUB_URL = 'https://github.com/MikeyMadeIt/gambitra'
