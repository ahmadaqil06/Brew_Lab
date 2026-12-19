import { Tip } from '../components/Beginner'
import { ExternalLink, ImagePlus, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CALIBRATION, FLAVORS } from '../data/flavors'
import { idbGet, idbSet, usePersistent } from '../lib/storage'
import { FlavorRadial } from '../components/FlavorRadial'
import { Button, Card, H2, Note, SectionTitle, cx } from '../components/ui'

export function FlavorGuidePage() {
  const [sel, setSel] = useState<string | null>('fruity')
  const [q, setQ] = useState('')
  const [notes, setNotes] = usePersistent<Record<string, string>>('flavorNotes', {})
  const [wheel, setWheel] = useState<string | null>(null)

  useEffect(() => {
    idbGet<Blob>('wheel').then((b) => b && setWheel(URL.createObjectURL(b))).catch(() => {})
  }, [])

  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    const out: { cat: string; catId: string; color: string; sub: string; name: string; aroma: string; reference: string }[] = []
    FLAVORS.forEach((f) => f.subs.forEach((s) => s.descriptors.forEach((d) => {
      const hay = `${f.name} ${s.name} ${d.name} ${d.aroma} ${d.reference} ${notes[d.name] ?? ''}`.toLowerCase()
      if (hay.includes(t)) out.push({ cat: f.name, catId: f.id, color: f.color, sub: s.name, ...d })
    })))
    return out
  }, [q, notes])

  const cat = FLAVORS.find((f) => f.id === sel)

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Referensi sensory" title="Flavor Guide" />
      <Tip title="Cara membaca wheel">
        <p>Mulai dari lingkaran tengah: rasanya lebih ke buah, manis, cokelat/kacang, atau bunga? Setelah yakin, baru pilih yang lebih spesifik di lingkaran luar.</p>
        <p>Wajar kalau awalnya hanya bisa bilang "manis" atau "asam segar". Kemampuan ini terlatih seiring waktu.</p>
      </Tip>

      <div className="relative mb-5">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input className="w-full rounded-2xl border border-line bg-paper py-3.5 pl-11 pr-4 text-base shadow-soft outline-none focus:border-sage" placeholder="Cari flavor: jasmine, lemon, caramel, cocoa…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari flavor" />
      </div>

      {q && (
        <Card className="mb-5 p-4">
          <div className="mb-2 text-xs text-muted">{results.length} hasil untuk “{q}”</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <button key={r.cat + r.name} className="flex items-start gap-3 rounded-xl bg-white/60 p-3 text-left hover:bg-white" onClick={() => { setSel(r.catId); setQ('') }}>
                <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: r.color }} />
                <span>
                  <span className="font-semibold">{r.name}</span>
                  <span className="block text-xs text-muted">{r.cat} › {r.sub} · {r.aroma}</span>
                  <span className="block text-xs text-sage-dark">Pembanding: {r.reference}</span>
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <Card className="p-5">
          <H2 className="mb-1">Peta kategori</H2>
          <p className="mb-3 text-xs text-muted">Baca dari tengah (kategori umum) ke luar (subkategori), lalu ke descriptor spesifik di panel kanan.</p>
          <div className="flex justify-center"><FlavorRadial selected={sel} onSelect={setSel} /></div>
          <ol className="mt-4 space-y-1.5 text-sm text-charcoal">
            <li><b>1.</b> Cicipi, lalu pilih kategori umum yang paling terasa (mis. Fruity).</li>
            <li><b>2.</b> Persempit ke subkategori (Citrus? Berry?).</li>
            <li><b>3.</b> Cari descriptor paling spesifik (Lemon vs Orange) dan bandingkan dengan bahan pembanding.</li>
            <li><b>4.</b> Kalau ragu, berhenti di level yang yakin. “Citrus” lebih berguna daripada tebakan yang salah.</li>
          </ol>
          <p className="mt-3 text-[11px] text-muted">Diagram edukasi original, disusun dari istilah WCR Sensory Lexicon. Bukan reproduksi artwork resmi SCA.</p>
        </Card>

        {cat && (
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-5 w-5 rounded-full" style={{ background: cat.color }} />
              <H2>{cat.name}</H2>
            </div>
            <p className="mb-4 text-sm text-charcoal">{cat.desc}</p>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {FLAVORS.map((f) => (
                <button key={f.id} onClick={() => setSel(f.id)} className={cx('rounded-full px-3 py-1 text-xs font-semibold transition', f.id === sel ? 'text-white' : 'bg-line/50 text-muted hover:bg-line')} style={f.id === sel ? { background: f.color } : undefined}>
                  {f.name}
                </button>
              ))}
            </div>
            <div className="space-y-4">
              {cat.subs.map((s) => (
                <div key={s.name}>
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: cat.color }}>{s.name}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {s.descriptors.map((d) => (
                      <div key={d.name} className="rounded-xl border border-line/70 bg-white/60 p-3">
                        <div className="font-semibold">{d.name}</div>
                        <div className="text-xs text-muted">Contoh aroma: {d.aroma}</div>
                        <div className="text-xs text-sage-dark">Bahan pembanding: {d.reference}</div>
                        <input className="mt-2 w-full rounded-lg border border-line/70 bg-paper px-2 py-1.5 text-xs outline-none focus:border-sage" placeholder="Catatan personal…" value={notes[d.name] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [d.name]: e.target.value }))} aria-label={`Catatan ${d.name}`} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <Card className="mt-5 p-5">
        <H2 className="mb-1">Sensory calibration</H2>
        <p className="mb-4 text-xs text-muted">Siapkan bahan pembanding, cium dan cicipi sebelum mencicipi kopi. Ulangi rutin untuk membangun memori rasa.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CALIBRATION.map((c) => (
            <div key={c.item} className="rounded-xl bg-white/60 p-4">
              <div className="font-display text-lg font-semibold">{c.item}</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">{c.category}</div>
              <p className="mt-1 text-sm text-charcoal">{c.task}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <H2 className="mb-2">Official SCA Coffee Taster’s Flavor Wheel</H2>
        <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
          <div className="flex min-h-[260px] items-center justify-center rounded-2xl border-2 border-dashed border-line bg-white/40 p-3">
            {wheel ? (
              <img src={wheel} alt="Official Coffee Taster's Flavor Wheel (salinan milik pengguna, ditampilkan tanpa modifikasi)" className="max-h-[520px] w-full object-contain" />
            ) : (
              <div className="text-center text-sm text-muted">
                <div className="mx-auto mb-2 h-24 w-24 rounded-full border-8 border-line" />
                Placeholder artwork resmi
                <div className="text-xs">Tidak disertakan karena memerlukan lisensi.</div>
              </div>
            )}
          </div>
          <div className="space-y-3 text-sm">
            <Note>
              Artwork resmi tidak dibundel dalam aplikasi ini. Jika Anda memiliki salinan resmi (mis. file dari SCA Store), unggah di sini: gambar disimpan lokal di perangkat dan ditampilkan apa adanya, tanpa diubah warna, susunan, atau dipotong. Navigasi interaktif tetap berada di area terpisah (diagram original di atas).
            </Note>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-espresso px-3.5 py-2 text-sm font-medium text-cream hover:bg-roast">
                <ImagePlus size={15} />Unggah salinan resmi
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; await idbSet('wheel', f); setWheel(URL.createObjectURL(f)) }} />
              </label>
              {wheel && <Button variant="danger" onClick={async () => { await idbSet('wheel', undefined); setWheel(null) }}><Trash2 size={15} />Hapus</Button>}
            </div>
            <div className="space-y-1">
              <a className="flex items-center gap-1 font-medium text-sage-dark hover:underline" href="https://sca.coffee/store/handbook" target="_blank" rel="noreferrer"><ExternalLink size={13} />SCA Coffee Taster’s Flavor Wheel 2016</a>
              <a className="flex items-center gap-1 font-medium text-sage-dark hover:underline" href="https://sca.coffee/store/p/coffee-tasters-flavor-wheel-large-format-english-sdrh4" target="_blank" rel="noreferrer"><ExternalLink size={13} />SCA Large Format (EPS)</a>
              <a className="flex items-center gap-1 font-medium text-sage-dark hover:underline" href="https://worldcoffeeresearch.org/resources/sensory-lexicon" target="_blank" rel="noreferrer"><ExternalLink size={13} />World Coffee Research Sensory Lexicon</a>
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Atribusi: Coffee Taster’s Flavor Wheel © Specialty Coffee Association (SCA) dan World Coffee Research (WCR), dikembangkan bersama UC Davis Coffee Center. Untuk penggunaan dalam publikasi, ikuti ketentuan lisensi dan persetujuan artwork dari SCA.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
