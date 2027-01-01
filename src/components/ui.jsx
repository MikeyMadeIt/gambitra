import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// shadcn-style primitives (cva + cn), dressed in Gambitra tokens.
export const cn = (...a) => twMerge(clsx(a))

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  { variants: { variant: {
      primary: 'bg-[var(--accent)] text-white hover:opacity-90 dark:text-[#171208]',
      soft: 'bg-[var(--surface2)] text-[var(--ink)] hover:bg-[color-mix(in_srgb,var(--surface2)_70%,var(--accent)_30%)]',
      outline: 'border border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)]',
      ghost: 'bg-transparent text-[var(--muted)] hover:text-[var(--ink)]',
      danger: 'border border-[var(--line)] bg-transparent text-[#c0453a] hover:border-[#c0453a]',
    }, size: { sm: 'h-9 px-3.5 text-[13px]', md: 'h-11 px-5', lg: 'h-12 px-6 text-[15px]' } },
    defaultVariants: { variant: 'primary', size: 'md' } })

export function Button({ variant, size, className, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export function Segmented({ options, value, onChange, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('grid gap-1 rounded-full bg-[var(--surface2)] p-1', className)}
      style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn('flex h-9 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-bold',
            value === o.value ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_4px_rgba(0,0,0,.14)]' : 'text-[var(--muted)] hover:text-[var(--ink)]')}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}

export function Eyebrow({ children, className }) {
  return <p className={cn('text-[11px] font-extrabold uppercase tracking-[0.24em] text-[var(--accent)]', className)}>{children}</p>
}
