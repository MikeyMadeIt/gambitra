import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export const cn = (...a) => twMerge(clsx(a))
// Chunky pixel game-menu buttons: bright color, bevel, hard shadow, press-down.
export const buttonVariants = cva(
  'px-btn inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  { variants: { variant: {
      primary: 'px-green', blue: 'px-blue', orange: 'px-orange', gold: 'px-gold',
      soft: 'px-soft', dark: 'px-dark', danger: 'px-red',
      outline: 'px-soft', ghost: 'px-soft',
    }, size: { sm: 'h-11 px-4 text-[13px]', md: 'h-12 px-6 text-[15px]', lg: 'h-[58px] px-8 text-[17px]' } },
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
          className={cn('flex h-12 min-w-0 items-center justify-center gap-1 px-1.5 font-pixel text-[13px] uppercase sm:gap-1.5 sm:px-2 sm:text-[14px]',
            value === o.value ? 'rounded-[10px] bg-[var(--surface2)] font-bold text-[var(--ink)] shadow-[inset_0_0_0_1.5px_#c9a227]' : 'rounded-[10px] text-[var(--muted)] hover:text-[var(--ink)]')}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}
export function Eyebrow({ children, className }) {
  return <p className={cn('font-display text-[10px] uppercase text-[var(--accent)] tracking-[0.14em]', className)}>{children}</p>
}
