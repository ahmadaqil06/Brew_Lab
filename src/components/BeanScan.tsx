import { Camera, Check, ImagePlus, Loader2, ScanText, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { idbGet } from '../lib/storage'
import type { ScanResult } from '../lib/beanScan'
import { Button, cx } from './ui'

export type ScanFields = Partial<Record<'coffeeName' | 'origin' | 'variety' | 'process' | 'roastLevel', string>>

const FIELDS: { key: keyof ScanFields; label: string }[] = [
  { key: 'coffeeName', label: 'Coffee name' },
  { key: 'origin', label: 'Origin' },
  { key: 'variety', label: 'Variety' },
  { key: 'process', label: 'Processing method' },
  { key: 'roastLevel', label: 'Roast level' },
]

/** Photo of the bean bag → OCR on device → review → fill the form */
export function BeanScan({ photo, onPhoto, onApply }: { photo: Blob | null; onPhoto: (b: Blob | null) => void; onApply: (f: ScanFields) => void }) {
  const cam = useRef<HTMLInputElement>(null)
  const gal = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState<{ pct: number; label: string } | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [draft, setDraft] = useState<ScanFields>({})
  const [use, setUse] = useState<Record<string, boolean>>({})
  const [showRaw, setShowRaw] = useState(false)

  useEffect(() => {
    if (!photo) return setUrl(null)
    const u = URL.createObjectURL(photo)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [photo])

  const handle = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setResult(null)
    setBusy({ pct: 1, label: 'Menyiapkan foto' })
    try {
      const { scanBeanLabel, makeThumb } = await import('../lib/beanScan')
      onPhoto(await makeThumb(file))
      const r = await scanBeanLabel(file, (pct, label) => setBusy({ pct, label }))
      setResult(r)
      const d: ScanFields = { coffeeName: r.coffeeName, origin: r.origin, variety: r.variety, process: r.process, roastLevel: r.roastLevel }
      setDraft(d)
      setUse(Object.fromEntries(FIELDS.map(({ key }) => [key, Boolean(d[key])])))
      if (!r.rawText.trim()) setError('Tulisan di foto belum terbaca. Coba foto lebih dekat, lurus, dan terang, tanpa pantulan cahaya.')
    } catch (e) {
      console.error(e)
      setError('Foto tidak bisa diproses di perangkat ini. Isi manual dulu, atau coba foto lain.')
    } finally {
      setBusy(null)
    }
  }

  const apply = () => {
    const out: ScanFields = {}
    for (const { key } of FIELDS) if (use[key] && draft[key]) out[key] = draft[key]
    onApply(out)
    setResult(null)
  }

  return (
    <div className="mb-4 rounded-2xl border border-dashed border-sage/70 bg-sage-soft/40 p-3.5">
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={gal} type="file" accept="image/*" className="hidden" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = '' }} />
      <div className="flex flex-wrap items-center gap-3">
        {url ? (
          <div className="relative">
            <img src={url} alt="Foto kemasan" className="h-20 w-20 rounded-xl object-cover shadow-sm" />
            <button type="button" aria-label="Hapus foto" onClick={() => { onPhoto(null); setResult(null) }} className="absolute -right-1.5 -top-1.5 rounded-full bg-espresso p-1 text-cream"><Trash2 size={11} /></button>
          </div>
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-white/70 text-sage-dark"><ScanText size={28} /></div>
        )}
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Foto kemasan beans</div>
          <p className="text-xs text-muted">Foto bagian label yang ada nama, origin, varietas, dan proses. Dibaca langsung di perangkat, foto tidak dikirim ke mana pun.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => cam.current?.click()} disabled={!!busy}><Camera size={15} />Ambil foto</Button>
            <Button variant="outline" onClick={() => gal.current?.click()} disabled={!!busy}><ImagePlus size={15} />Dari galeri</Button>
          </div>
        </div>
      </div>

      {busy && (
        <div className="mt-3" role="status">
          <div className="mb-1 flex items-center gap-2 text-xs text-muted"><Loader2 size={13} className="animate-spin" />{busy.label}… {busy.pct}%</div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/70"><div className="h-full rounded-full bg-sage transition-all" style={{ width: `${busy.pct}%` }} /></div>
          <p className="mt-1 text-[11px] text-muted">Scan pertama butuh beberapa detik untuk memuat mesin OCR.</p>
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-terracotta/10 px-3 py-2 text-xs text-terracotta">{error}</p>}

      {result && (
        <div className="mt-3 animate-fade-up rounded-xl bg-white/85 p-3" data-scan-review>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold">Hasil scan, cek dulu sebelum dipakai</span>
            <button type="button" onClick={() => setResult(null)} className="rounded p-1 text-muted hover:bg-line/40" aria-label="Tutup hasil"><X size={15} /></button>
          </div>
          <div className="space-y-2">
            {FIELDS.map(({ key, label }) => (
              <label key={key} className="grid grid-cols-[22px_110px_1fr] items-center gap-2 text-sm">
                <input type="checkbox" checked={!!use[key]} onChange={(e) => setUse((u) => ({ ...u, [key]: e.target.checked }))} />
                <span className="text-xs text-muted">{label}</span>
                <input
                  className={cx('w-full rounded-lg border px-2 py-1.5 text-sm', draft[key] ? 'border-line bg-white' : 'border-dashed border-line bg-paper')}
                  value={draft[key] ?? ''}
                  placeholder="tidak terbaca, isi manual"
                  onChange={(e) => { const v = e.target.value; setDraft((d) => ({ ...d, [key]: v })); setUse((u) => ({ ...u, [key]: v.trim().length > 0 })) }}
                />
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="text-xs text-muted underline" onClick={() => setShowRaw((s) => !s)}>{showRaw ? 'Sembunyikan' : 'Lihat'} teks yang terbaca</button>
            <Button variant="primary" onClick={apply}><Check size={15} />Isi ke form</Button>
          </div>
          {showRaw && <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-paper p-2 text-[11px] text-muted">{result.rawText || '(kosong)'}</pre>}
        </div>
      )}
    </div>
  )
}

/** Thumbnail of the saved bag photo in the log list */
export function LogPhoto({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let u: string | null = null
    idbGet<Blob>('photo:' + id).then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } }).catch(() => {})
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [id])
  if (!url) return null
  return <img src={url} alt="Foto kemasan" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
}
