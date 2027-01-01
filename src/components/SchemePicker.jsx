import { Check } from 'lucide-react'
import { SCHEMES } from '../lib/prefs.js'
export default function SchemePicker({ scheme, setScheme, dark, compact }) {
  return (
    <div>
      <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>Arena theme</p>
      <div className={`grid gap-1.5 ${compact ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'}`} role="group" aria-label="Color scheme">
        {SCHEMES.map(s => (
          <button key={s.id} onClick={() => setScheme(s.id)} aria-pressed={scheme === s.id}
            className={`flex min-h-14 items-center gap-2 border-[3px] px-2 py-2 text-left sm:gap-2.5 sm:px-2.5 transition ${scheme === s.id ? 'border-[#171008] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[3px_3px_0_#171008]' : 'border-transparent opacity-80 hover:opacity-100'}`} style={{borderRadius:8}}>
            <span className="grid shrink-0 grid-cols-2 overflow-hidden ring-1 ring-black/20">
              <span className="h-3 w-3" style={{ background: s.sw[0] }} /><span className="h-3 w-3" style={{ background: s.sw[1] }} />
              <span className="h-3 w-3" style={{ background: s.sw[1] }} /><span className="h-3 w-3" style={{ background: s.sw[0] }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-extrabold leading-tight">{s.label}</span>
              {!compact && <span className={`hidden text-[11px] font-semibold leading-tight min-[480px]:block ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>{s.note}</span>}
            </span>
            <span className="h-3 w-3 shrink-0 " style={{ background: s.sw[2] }} />
            {scheme === s.id && <Check size={15} className="shrink-0" style={{ color: s.sw[2] }} />}
          </button>
        ))}
      </div>
    </div>
  )
}
