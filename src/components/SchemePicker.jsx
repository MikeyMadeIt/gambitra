import { Check } from 'lucide-react'
import { SCHEMES } from '../lib/prefs.js'
export default function SchemePicker({ scheme, setScheme, dark, compact }) {
  return (
    <div>
      <p className={`mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>Arena theme</p>
      <div className={`grid gap-1.5 ${compact ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'}`} role="group" aria-label="Color scheme">
        {SCHEMES.map(s => (
          <button key={s.id} onClick={() => setScheme(s.id)} aria-pressed={scheme === s.id}
            className={`flex min-h-14 items-center gap-1.5 border-2 px-1.5 py-2 text-left sm:gap-2.5 sm:px-2.5 transition ${scheme === s.id ? 'border-[var(--accent)] bg-[var(--surface2)] text-[var(--ink)]' : 'border-transparent opacity-80 hover:opacity-100'}`} style={{borderRadius:8}}>
            <span className="grid shrink-0 grid-cols-2 overflow-hidden ring-1 ring-black/20">
              <span className="h-3 w-3" style={{ background: s.sw[0] }} /><span className="h-3 w-3" style={{ background: s.sw[1] }} />
              <span className="h-3 w-3" style={{ background: s.sw[1] }} /><span className="h-3 w-3" style={{ background: s.sw[0] }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-extrabold sm:text-[13px] leading-tight">{s.label}</span>
              {!compact && <span className={`hidden text-[11px] font-semibold leading-tight min-[480px]:block ${dark ? 'text-[var(--rail-muted)]' : 'text-[var(--muted)]'}`}>{s.note}</span>}
            </span>
            <span className="hidden h-3 w-3 shrink-0 min-[480px]:block " style={{ background: s.sw[2] }} />
            {scheme === s.id && <Check size={15} className="shrink-0" style={{ color: s.sw[2] }} />}
          </button>
        ))}
      </div>
    </div>
  )
}
