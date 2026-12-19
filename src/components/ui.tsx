import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { RecipeLabel } from '../lib/types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cx('rounded-2xl border border-line/70 bg-paper shadow-soft', className)}>
      {children}
    </div>
  )
}

type BtnVariant = 'primary' | 'ghost' | 'soft' | 'danger' | 'outline'
export function Button({ variant = 'soft', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const v: Record<BtnVariant, string> = {
    primary: 'bg-espresso text-cream hover:bg-roast',
    soft: 'bg-caramel-soft/70 text-espresso hover:bg-caramel-soft',
    ghost: 'text-espresso hover:bg-espresso/5',
    outline: 'border border-line text-espresso hover:bg-paper',
    danger: 'text-terracotta hover:bg-terracotta/10',
  }
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
        v[variant],
        className,
      )}
    >
      {children}
    </button>
  )
}

export function SectionTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-dark">{eyebrow}</div>}
        <h1 className="font-display text-3xl font-semibold tracking-tight text-espresso md:text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx('font-display text-xl font-semibold text-espresso', className)}>{children}</h2>
}

/** Number input that lets the user type freely and commits valid numbers */
export function NumField({
  label, value, onChange, unit, step = 1, min = 0, max, decimals = 2, hint, locked, onLock, className,
}: {
  label: string; value: number; onChange: (v: number) => void; unit?: string; step?: number; min?: number; max?: number; decimals?: number
  hint?: string; locked?: boolean; onLock?: () => void; className?: string
}) {
  const fmt = (v: number) => (Number.isFinite(v) ? String(Math.round(v * 10 ** decimals) / 10 ** decimals) : '')
  const [txt, setTxt] = useState(fmt(value))
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    if (!focus) setTxt(fmt(value))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, focus])
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 flex items-center justify-between gap-2 text-xs font-medium text-muted">
        <span>{label}</span>
        {onLock && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              onLock()
            }}
            className={cx('rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide transition', locked ? 'bg-sage text-white' : 'bg-line/60 text-muted hover:bg-line')}
            title="Kunci nilai ini saat variabel lain berubah"
          >
            {locked ? '🔒 Locked' : 'Lock'}
          </button>
        )}
      </span>
      <span className={cx('flex items-center rounded-xl border bg-white/70 px-3 transition focus-within:border-sage', locked ? 'border-sage/60' : 'border-line')}>
        <input
          inputMode="decimal"
          className="tabular w-full min-w-0 bg-transparent py-2.5 text-lg font-semibold text-espresso outline-none"
          value={txt}
          onFocus={() => setFocus(true)}
          onBlur={() => {
            setFocus(false)
            setTxt(fmt(value))
          }}
          onChange={(e) => {
            const t = e.target.value.replace(',', '.')
            setTxt(e.target.value)
            const v = parseFloat(t)
            if (t.trim() !== '' && Number.isFinite(v) && v >= min && (max === undefined || v <= max)) onChange(v)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              const nv = Math.max(min, Math.round((value + (e.key === 'ArrowUp' ? step : -step)) * 1e4) / 1e4)
              onChange(max !== undefined ? Math.min(max, nv) : nv)
              setTxt(fmt(nv))
            }
          }}
          aria-label={label}
        />
        {unit && <span className="ml-1 shrink-0 text-sm text-muted">{unit}</span>}
      </span>
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  )
}

export function TextField({ label, value, onChange, placeholder, multiline, className }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; className?: string }) {
  const cls = 'w-full rounded-xl border border-line bg-white/70 px-3 py-2.5 text-sm text-espresso outline-none transition focus:border-sage'
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
      {multiline ? (
        <textarea className={cx(cls, 'min-h-[72px] resize-y')} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={cls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

export function Select<T extends string>({ label, value, onChange, options, className }: { label?: string; value: T; onChange: (v: T) => void; options: { value: T; label: string; group?: string }[]; className?: string }) {
  const groups = Array.from(new Set(options.map((o) => o.group ?? '')))
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1 block text-xs font-medium text-muted">{label}</span>}
      <select
        className="w-full appearance-none rounded-xl border border-line bg-white/70 bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat px-3 py-2.5 pr-9 text-sm font-medium text-espresso outline-none focus:border-sage"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237a6a5d' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {groups.map((g) =>
          g ? (
            <optgroup key={g} label={g}>
              {options.filter((o) => o.group === g).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </optgroup>
          ) : (
            options.filter((o) => !o.group).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
          ),
        )}
      </select>
    </label>
  )
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={cx('inline-flex rounded-xl bg-line/50 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx('flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition', value === o.value ? 'bg-paper text-espresso shadow-soft' : 'text-muted hover:text-espresso')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function LabelBadge({ label }: { label: RecipeLabel }) {
  const c: Record<RecipeLabel, string> = {
    Baseline: 'bg-sage-soft text-sage-dark',
    'Reference Recipe': 'bg-caramel-soft text-roast',
    'Custom Recipe': 'bg-terracotta/15 text-terracotta',
  }
  return <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', c[label])}>{label}</span>
}

export function Stat({ label, value, unit, hint, accent }: { label: string; value: ReactNode; unit?: string; hint?: string; accent?: boolean }) {
  return (
    <div className={cx('rounded-xl px-4 py-3', accent ? 'bg-espresso text-cream' : 'bg-white/60')}>
      <div className={cx('text-[11px] font-medium uppercase tracking-wider', accent ? 'text-cream/70' : 'text-muted')}>{label}</div>
      <div className="tabular mt-0.5 font-display text-2xl font-semibold">
        {value}
        {unit && <span className={cx('ml-1 font-sans text-sm font-medium', accent ? 'text-cream/70' : 'text-muted')}>{unit}</span>}
      </div>
      {hint && <div className={cx('mt-0.5 text-[11px]', accent ? 'text-cream/70' : 'text-muted')}>{hint}</div>}
    </div>
  )
}

export function Note({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' }) {
  return (
    <div className={cx('rounded-xl px-4 py-3 text-sm leading-relaxed', tone === 'warn' ? 'bg-terracotta/10 text-roast' : 'bg-sage-soft/70 text-charcoal')}>
      {children}
    </div>
  )
}

function useFocusInto(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open || !ref.current) return
    const el = ref.current
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      const f = el.querySelector<HTMLElement>('input,textarea,select,button')
      f?.focus({ preventScroll: true })
      if (f instanceof HTMLInputElement) f.select()
    })
  }, [open])
  return ref
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useFocusInto(open)
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div ref={ref} className="max-h-[90vh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl bg-paper p-6 shadow-lift sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <H2 className="mb-4">{title}</H2>
        {children}
      </div>
    </div>
  )
}

/** Panel that opens right where the user clicked (no overlay, no scrolling needed) */
export function InlinePanel({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useFocusInto(open)
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div ref={ref} className="mt-3 animate-fade-up rounded-2xl border border-sage/50 bg-white/80 p-4 shadow-soft">
      <div className="mb-3 font-display text-base font-semibold text-espresso">{title}</div>
      {children}
    </div>
  )
}
