import { ArrowRight, Lightbulb, Sprout, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useStore } from '../store'
import { Button } from './ui'

/** First-launch sheet: asks whether the person is new to coffee, which turns plain-language tips on or off */
export function WelcomeSheet() {
  const { beginner, setBeginner, navigate } = useStore()
  if (beginner !== null) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Selamat datang">
      <div className="w-full max-w-md animate-fade-up rounded-t-3xl bg-paper p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-lift sm:rounded-3xl">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft text-sage-dark"><Sprout size={24} /></div>
        <h2 className="font-display text-2xl font-semibold leading-tight">Selamat datang di V60 Brew Lab</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Aplikasi ini membantu kamu menyeduh kopi manual, mencatat rasanya, lalu memperbaiki seduhan berikutnya. Seberapa jauh kamu sudah kenal kopi?
        </p>
        <div className="mt-5 space-y-2.5">
          <button
            onClick={() => { setBeginner(true); navigate('start') }}
            className="flex w-full items-start gap-3 rounded-2xl border-2 border-sage bg-sage-soft/50 p-4 text-left transition active:scale-[0.99]"
          >
            <span className="text-2xl leading-none">🌱</span>
            <span>
              <span className="block font-semibold">Saya baru mulai ngopi</span>
              <span className="block text-xs leading-relaxed text-muted">Tunjukkan panduan langkah demi langkah dan penjelasan istilah dengan bahasa sederhana.</span>
            </span>
          </button>
          <button
            onClick={() => setBeginner(false)}
            className="flex w-full items-start gap-3 rounded-2xl border border-line bg-white/60 p-4 text-left transition active:scale-[0.99]"
          >
            <span className="text-2xl leading-none">☕</span>
            <span>
              <span className="block font-semibold">Saya sudah biasa manual brew</span>
              <span className="block text-xs leading-relaxed text-muted">Langsung ke kalkulator. Panduan pemula tetap bisa dibuka kapan saja dari menu.</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

/** Plain-language tip, shown only in beginner mode */
export function Tip({ title, children, action }: { title?: string; children: ReactNode; action?: { label: string; onClick: () => void } }) {
  const { beginner, setBeginner } = useStore()
  if (!beginner) return null
  return (
    <div className="relative mb-4 rounded-2xl border border-sage/40 bg-sage-soft/60 p-4 pr-10 text-sm leading-relaxed text-charcoal">
      <button onClick={() => setBeginner(false)} className="absolute right-2 top-2 rounded-lg p-1.5 text-muted hover:bg-white/60" aria-label="Matikan tips pemula" title="Matikan tips pemula"><X size={14} /></button>
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sage-dark"><Lightbulb size={13} />{title ?? 'Tips pemula'}</div>
      <div className="space-y-1.5">{children}</div>
      {action && (
        <Button variant="outline" className="mt-3 bg-white/70" onClick={action.onClick}>{action.label}<ArrowRight size={14} /></Button>
      )}
    </div>
  )
}

/** Short inline explanation under a field, beginner mode only */
export function FieldHelp({ children }: { children: ReactNode }) {
  const { beginner } = useStore()
  if (!beginner) return null
  return <p className="mt-1 text-[11px] leading-snug text-sage-dark">{children}</p>
}
