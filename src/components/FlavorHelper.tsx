import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { FLAVORS } from '../data/flavors'
import { FlavorRadial } from './FlavorRadial'
import { Segmented, cx } from './ui'

const has = (list: string, item: string) => list.split(',').map((x) => x.trim().toLowerCase()).includes(item.toLowerCase())
export const toggleNote = (list: string, item: string) => {
  const parts = list.split(',').map((x) => x.trim()).filter(Boolean)
  return has(list, item) ? parts.filter((p) => p.toLowerCase() !== item.toLowerCase()).join(', ') : [...parts, item].join(', ')
}

/** Flavor wheel guide shown inside the Sensory Log form: tap a descriptor to add it to Aroma or Flavor notes */
export function FlavorHelper({ aroma, flavor, onAroma, onFlavor }: { aroma: string; flavor: string; onAroma: (v: string) => void; onFlavor: (v: string) => void }) {
  const [sel, setSel] = useState<string | null>(null)
  const [target, setTarget] = useState<'aroma' | 'flavor'>('flavor')
  const cat = FLAVORS.find((f) => f.id === sel)
  const cur = target === 'aroma' ? aroma : flavor
  const set = target === 'aroma' ? onAroma : onFlavor

  return (
    <div className="rounded-2xl border border-line/70 bg-white/50 p-4">
      <div className="mb-3 rounded-xl bg-sage-soft/70 px-3 py-2.5 text-[13px] leading-relaxed text-charcoal">
        <b>Sambil mencicipi:</b> cium aroma dulu, lalu seruput saat panas, hangat, dan dingin. Mulai dari <b>tengah wheel</b> (kategori umum), lalu bergerak keluar ke rasa yang lebih spesifik. Berhenti di level yang kamu yakini. Tap descriptor untuk menambahkannya ke catatan.
      </div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,300px)_1fr]">
        <div className="mx-auto w-full max-w-[300px]">
          <FlavorRadial selected={sel} onSelect={(id) => setSel(id === sel ? null : id)} size={360} />
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted">Tambahkan ke</span>
            <Segmented value={target} onChange={setTarget} options={[{ value: 'aroma', label: 'Aroma notes' }, { value: 'flavor', label: 'Flavor notes' }]} />
          </div>
          {!cat && (
            <div className="flex flex-wrap gap-1.5">
              {FLAVORS.map((f) => (
                <button key={f.id} type="button" onClick={() => setSel(f.id)} className="rounded-full px-3 py-1.5 text-xs font-semibold text-white transition active:scale-95" style={{ background: f.color }}>
                  {f.name}
                </button>
              ))}
              <p className="mt-2 w-full text-xs text-muted">Pilih kategori yang paling terasa, di wheel atau di tombol ini.</p>
            </div>
          )}
          {cat && (
            <div className="animate-fade-up">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: cat.color }} />
                <span className="font-semibold">{cat.name}</span>
                <button type="button" className="ml-auto text-xs font-medium text-muted underline" onClick={() => setSel(null)}>Ganti kategori</button>
              </div>
              <div className="space-y-2">
                {cat.subs.map((s) => (
                  <div key={s.name}>
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider" style={{ color: cat.color }}>{s.name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.descriptors.map((d) => {
                        const on = has(cur, d.name)
                        return (
                          <button
                            key={d.name}
                            type="button"
                            title={`${d.aroma} · pembanding: ${d.reference}`}
                            onClick={() => set(toggleNote(cur, d.name))}
                            className={cx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition active:scale-95', on ? 'border-transparent text-white' : 'border-line bg-paper text-espresso hover:border-sage')}
                            style={on ? { background: cat.color } : undefined}
                          >
                            {on ? <Check size={12} /> : <Plus size={12} />}
                            {d.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-[11px] text-muted">Diagram edukasi original berbasis WCR Sensory Lexicon, bukan artwork resmi SCA.</p>
    </div>
  )
}
