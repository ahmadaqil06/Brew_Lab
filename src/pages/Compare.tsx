import { ArrowLeftRight } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, METHODS, methodById } from '../data/methods'
import { MethodArt } from '../components/MethodArt'
import { Card, Note, SectionTitle, Select, cx } from '../components/ui'
import { Level } from './Methods'
import { SensoryRadar } from '../components/Radar'
import { useStore } from '../store'
import type { SensoryScores } from '../lib/types'

const PAIRS: [string, string, string][] = [
  ['v60', 'japanese-iced', 'V60 Hot vs Japanese Iced V60'],
  ['v60', 'kalita', 'V60 vs Kalita Wave'],
  ['v60', 'switch-hybrid', 'V60 vs Hario Switch'],
  ['frenchpress', 'clever', 'French Press vs Clever Dripper'],
  ['cold-brew', 'japanese-iced', 'Cold Brew vs Japanese Iced Coffee'],
]

const PRINCIPLE: Record<string, string> = {
  percolation: 'Percolation (air mengalir melewati bed)',
  immersion: 'Immersion (kopi direndam)',
  hybrid: 'Hybrid (immersion + percolation)',
  iced: 'Iced: ekstraksi panas lalu dingin, atau ekstraksi dingin',
  other: 'Lainnya (tekanan uap, vakum, rebus, gravitasi)',
}

export function ComparePage() {
  const { recipes, logs } = useStore()
  const [a, setA] = useState('v60')
  const [b, setB] = useState('japanese-iced')
  const ma = methodById(a)
  const mb = methodById(b)
  const opts = METHODS.map((m) => ({ value: m.id, label: m.name, group: CATEGORIES.find((c) => c.id === m.category)!.name }))
  const baseOf = (id: string) => recipes.find((r) => r.methodId === id && r.label === 'Baseline') ?? recipes.find((r) => r.methodId === id)
  const avg = (id: string): SensoryScores | null => {
    const ls = logs.filter((l) => l.methodId === id)
    if (!ls.length) return null
    const k = ['acidity', 'sweetness', 'bitterness', 'body', 'clarity', 'aftertaste'] as const
    return Object.fromEntries(k.map((x) => [x, ls.reduce((s, l) => s + l.scores[x], 0) / ls.length])) as unknown as SensoryScores
  }
  const ra = baseOf(a)
  const rb = baseOf(b)

  const rows: { label: string; a: React.ReactNode; b: React.ReactNode }[] = [
    { label: 'Brewing principle', a: PRINCIPLE[ma.category], b: PRINCIPLE[mb.category] },
    { label: 'Equipment', a: ma.equipment.slice(0, 3).join(', '), b: mb.equipment.slice(0, 3).join(', ') },
    { label: 'Extraction variables', a: ma.variables.join(', '), b: mb.variables.join(', ') },
    { label: 'Brewing time', a: ma.brewTime, b: mb.brewTime },
    { label: 'Beverage yield', a: ma.yieldText, b: mb.yieldText },
    { label: 'Baseline', a: ra ? `${ra.dose} g · 1:${Math.round(ra.ratio * 100) / 100} · ${ra.temp}°C` : '—', b: rb ? `${rb.dose} g · 1:${Math.round(rb.ratio * 100) / 100} · ${rb.temp}°C` : '—' },
    { label: 'Body', a: <Level label="" value={ma.sensory.body} />, b: <Level label="" value={mb.sensory.body} /> },
    { label: 'Acidity perception', a: <Level label="" value={ma.sensory.acidity} />, b: <Level label="" value={mb.sensory.acidity} /> },
    { label: 'Clarity', a: <Level label="" value={ma.sensory.clarity} />, b: <Level label="" value={mb.sensory.clarity} /> },
    { label: 'Flavor characteristics', a: ma.sensory.text, b: mb.sensory.text },
  ]
  const sa = avg(a)
  const sb = avg(b)

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Brewing methods" title="Method Comparison" />
      <div className="scrollbar-none mb-4 flex gap-1.5 overflow-x-auto">
        {PAIRS.map(([x, y, label]) => (
          <button key={label} onClick={() => { setA(x); setB(y) }} className={cx('shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition', a === x && b === y ? 'bg-espresso text-cream' : 'bg-line/50 text-muted hover:bg-line')}>{label}</button>
        ))}
      </div>
      <Card className="mb-5 grid items-end gap-3 p-4 sm:grid-cols-[1fr_auto_1fr]">
        <Select label="Metode A" value={a} onChange={setA} options={opts} />
        <button className="mx-auto rounded-full bg-line/50 p-2 hover:bg-line" onClick={() => { setA(b); setB(a) }} aria-label="Tukar"><ArrowLeftRight size={16} /></button>
        <Select label="Metode B" value={b} onChange={setB} options={opts} />
      </Card>

      {/* mobile: stacked rows */}
      <Card className="p-0 md:hidden">
        <div className="sticky top-0 z-10 grid grid-cols-2 gap-3 rounded-t-2xl border-b border-line bg-paper/95 p-3 backdrop-blur">
          {[ma, mb].map((m, i) => (
            <div key={m.id} className="flex items-center gap-2">
              <MethodArt id={m.id} className="h-10 w-10 shrink-0" />
              <span className="text-sm font-semibold leading-tight"><span className="mr-1 text-[10px] font-bold text-sage-dark">{i ? 'B' : 'A'}</span>{m.name}</span>
            </div>
          ))}
        </div>
        {rows.map((r) => (
          <div key={r.label} className="border-b border-line/60 px-3 py-3 last:border-0">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">{r.label}</div>
            <div className="grid grid-cols-2 gap-3 text-[13px] leading-snug">
              <div>{r.a}</div>
              <div>{r.b}</div>
            </div>
          </div>
        ))}
      </Card>

      <Card className="hidden overflow-x-auto p-0 md:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="w-44 p-4" />
              {[ma, mb].map((m) => (
                <th key={m.id} className="p-4 text-left">
                  <div className="flex items-center gap-3"><MethodArt id={m.id} className="h-14 w-14" /><span className="font-display text-lg font-semibold">{m.name}</span></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-line/60 align-top last:border-0">
                <td className="p-4 text-xs font-semibold uppercase tracking-wider text-muted">{r.label}</td>
                <td className="p-4">{r.a}</td>
                <td className="p-4">{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_1fr]">
        <Note>Perbedaan sensory di atas bersifat kecenderungan, bukan hukum universal. Hasil aktual juga dipengaruhi bean, roast level, grinder, komposisi air, dan resep. Gunakan Sensory Log untuk membandingkan hasil Anda sendiri.</Note>
        <Card className="p-5">
          <div className="mb-1 font-display text-lg font-semibold">Rata-rata skor Anda</div>
          {sa || sb ? (
            <SensoryRadar series={[sa && { name: ma.name, scores: sa }, sb && { name: mb.name, scores: sb }].filter(Boolean) as { name: string; scores: SensoryScores }[]} height={260} />
          ) : (
            <p className="text-sm text-muted">Belum ada Sensory Log untuk kedua metode ini.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
