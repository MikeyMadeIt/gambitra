import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export const cn = (...a) => twMerge(clsx(a))
export const buttonVariants = cva(
  'pixel-btn inline-flex items-center justify-center gap-2 whitespace-nowrap text-[15px] font-bold transition disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  { variants: { variant: {
      primary: 'bg-[var(--accent)] text-[var(--accent-ink)] hover:brightness-110',
      soft: 'bg-[var(--surface2)] text-[var(--ink)] hover:brightness-110',
      outline: 'border-2 border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--accent)]',
      ghost: 'bg-transparent text-[var(--muted)] hover:text-[var(--ink)]',
      danger: 'bg-[#d93a2b] text-white hover:brightness-110',
    }, size: { sm: 'h-9 px-3.5 text-[13px]', md: 'h-11 px-5', lg: 'h-[52px] px-7 text-base' } },
    defaultVariants: { variant: 'primary', size: 'md' } })
export function Button({ variant, size, className, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
export function Segmented({ options, value, onChange, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('grid gap-1 border-[3px] border-[#171008] bg-[var(--surface2)] p-1', className)}
      style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn('flex h-10 items-center justify-center gap-1.5 px-2 text-[15px] font-bold',
            value === o.value ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]')}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}
export function Eyebrow({ children, className }) {
  return <p className={cn('font-display text-[10px] uppercase text-[var(--accent)]', className)}>{children}</p>
}
