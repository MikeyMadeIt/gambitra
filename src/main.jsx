import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Loading screen: hold briefly so it registers, then reveal once.
const bootStart = performance.now()
requestAnimationFrame(() => {
  const wait = Math.max(0, 850 - (performance.now() - bootStart))
  setTimeout(() => document.getElementById('boot')?.classList.add('done'), wait)
})
setTimeout(() => document.getElementById('boot')?.classList.add('done'), 3000) // failsafe
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
