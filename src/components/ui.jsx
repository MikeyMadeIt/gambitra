import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export const cn = (...a) => twMerge(clsx(a))
// Chunky pixel game-menu buttons: bright color, bevel, hard shadow, press-down.
export const buttonVariants = cva(
  'px-btn inline-flex min-w-0 max-w-full items-center justify-center gap-1.5 text-center leading-[1.15] [text-wrap:balance] disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  { variants: { variant: {
      primary: 'px-green', blue: 'px-blue', orange: 'px-orange', gold: 'px-gold',
      soft: 'px-soft', dark: 'px-dark', danger: 'px-red',
      outline: 'px-soft', ghost: 'px-soft',
    }, size: { sm: 'min-h-11 px-3 py-2 text-[12.5px] sm:px-4 sm:text-[13px]', md: 'min-h-12 px-3.5 py-2.5 text-[13.5px] sm:px-6 sm:text-[15px]', lg: 'min-h-[54px] px-4 py-3 text-[15px] sm:min-h-[58px] sm:px-8 sm:text-[17px]' } },
    defaultVariants: { variant: 'primary', size: 'md' } })
export function Button({ variant, size, className, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
export function Segmented({ options, value, onChange, label, className }) {
  return (
    <div role="group" aria-label={label} className={cn('grid gap-1.5 border border-[var(--line)] bg-black/20 p-1.5', className)}
      style={{ gridTemplateColumns: `repeat(${options.length},1fr)`, borderRadius: 14 }}>
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn('flex min-h-12 min-w-0 items-center justify-center gap-1 px-1 py-1.5 text-center font-pixel text-[12px] uppercase leading-[1.1] [overflow-wrap:anywhere] sm:gap-1.5 sm:px-2 sm:text-[14px]',
            value === o.value ? 'rounded-[10px] bg-[var(--surface2)] font-bold text-[var(--ink)] shadow-[inset_0_0_0_1.5px_#c9a227]' : 'rounded-[10px] text-[var(--muted)] hover:text-[var(--ink)]')}>
          {o.icon}<span className="min-w-0">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
export function Eyebrow({ children, className }) {
  return <p className={cn('font-display text-[10px] uppercase text-[var(--accent)] tracking-[0.14em]', className)}>{children}</p>
}
