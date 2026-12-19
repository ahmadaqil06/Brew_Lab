import { Tip } from '../components/Beginner'
import { Download, FileSpreadsheet, Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { METHODS, methodById } from '../data/methods'
import { uid } from '../lib/calc'
import { LOG_HEADERS, downloadCSV, downloadXlsx, logRows } from '../lib/export'
import type { SensoryLog, SensoryScores } from '../lib/types'
import { SCORE_KEYS, SensoryRadar } from '../components/Radar'
import { Button, Card, H2, Modal, NumField, SectionTitle, Select, TextField, cx } from '../components/ui'
import { useStore } from '../store'
import { FlavorHelper } from '../components/FlavorHelper'
import { BeanScan, LogPhoto } from '../components/BeanScan'
import { OpenSharedLinkButton, ShareLogButton } from '../components/ShareLog'
import { idbGet, idbSet } from '../lib/storage'

const emptyScores: SensoryScores = { acidity: 3, sweetness: 3, bitterness: 3, body: 3, clarity: 3, aftertaste: 3 }
const emptyLog = (): SensoryLog => ({
  id: uid(), createdAt: Date.now(), methodId: 'v60', recipeName: '', coffeeName: '', origin: '', variety: '', process: '', roastLevel: '', roastDate: '',
  grinder: '', grindSetting: '', dose: 15, water: 250, ratio: 16.67, temp: 93, brewTime: '', scores: { ...emptyScores },
  aroma: '', flavor: '', mouthfeel: '', impression: '', nextChange: '',
})

const SCORE_HINT: Record<keyof SensoryScores, string> = {
  acidity: 'Intensitas & kualitas asam',
  sweetness: 'Kesan manis',
  bitterness: 'Intensitas pahit (5 = sangat pahit)',
  body: 'Berat / tekstur di mulut',
  clarity: 'Kejernihan flavor',
  aftertaste: 'Panjang & kualitas finish',
}

function ScoreInput({ label, hint, value, onChange }: { label: string; hint: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-[11px] text-muted">{hint}</span>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cx('h-10 flex-1 rounded-xl text-sm font-semibold transition active:scale-95', n <= value ? 'bg-sage-dark text-white' : 'bg-line/50 text-muted hover:bg-line')}
            aria-label={`${label} ${n}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SensoryLogPage() {
  const { logs, setLogs, logDraft, setLogDraft } = useStore()
  const [editing, setEditing] = useState<SensoryLog | null>(null)
  const [compare, setCompare] = useState<string[]>([])
  const [confirmDel, setConfirmDel] = useState<SensoryLog | null>(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (logDraft) {
      setEditing({ ...emptyLog(), ...logDraft })
      setLogDraft(null)
    }
  }, [logDraft, setLogDraft])

  const save = (l: SensoryLog) => {
    setLogs((all) => (all.some((x) => x.id === l.id) ? all.map((x) => (x.id === l.id ? l : x)) : [l, ...all]))
    setEditing(null)
  }

  const shown = logs.filter((l) => filter === 'all' || l.methodId === filter)
  const compareLogs = logs.filter((l) => compare.includes(l.id))

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Setelah brewing" title="Sensory Log">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadCSV(`v60-sensory-log-${new Date().toISOString().slice(0, 10)}.csv`, LOG_HEADERS, logRows(logs))}><Download size={15} />CSV</Button>
          <Button variant="outline" onClick={() => downloadXlsx(`v60-sensory-log-${new Date().toISOString().slice(0, 10)}.xlsx`, 'Sensory Log', LOG_HEADERS, logRows(logs))}><FileSpreadsheet size={15} />Excel (.xlsx)</Button>
          <OpenSharedLinkButton />
          <Button variant="primary" onClick={() => setEditing(emptyLog())}><Plus size={15} />Catatan baru</Button>
        </div>
      </SectionTitle>
      <Tip title="Cara mengisi catatan">
        <p>Tekan <b>Catatan baru</b>. Foto kemasan kopi supaya nama, asal, varietas, dan proses terisi otomatis.</p>
        <p>Beri nilai 1–5 sesuai yang kamu rasakan. 3 artinya sedang. Tidak ada jawaban salah, yang penting jujur dan konsisten.</p>
      </Tip>

      {editing && <LogForm log={editing} onCancel={() => setEditing(null)} onSave={save} />}

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Select className="w-64" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'Semua metode' }, ...METHODS.filter((m) => logs.some((l) => l.methodId === m.id)).map((m) => ({ value: m.id, label: m.name }))]} />
            <span className="text-xs text-muted">{shown.length} catatan · tersimpan di perangkat</span>
          </div>
          {shown.length === 0 && <Card className="p-8 text-center text-sm text-muted">Belum ada catatan. Selesaikan brew di Timer lalu tekan “Catat Sensory Log”.</Card>}
          {shown.map((l) => (
            <Card key={l.id} className={cx('p-4 transition', compare.includes(l.id) && 'ring-2 ring-sage')}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                {l.photo && <LogPhoto key={l.id + '-' + l.photo} id={l.id} />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-semibold leading-tight">{l.coffeeName || 'Tanpa nama'}</span>
                    {l.sample && <span className="rounded-full bg-caramel-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-roast">Sample</span>}
                    {l.sharedBy && <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-sage-dark">dari {l.sharedBy}</span>}
                  </div>
                  <div className="text-xs text-muted">
                    {new Date(l.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · {methodById(l.methodId).name} · {l.dose} g / {l.water} g · 1:{l.ratio} · {l.temp}°C · {l.brewTime}
                  </div>
                  <div className="mt-1 text-xs text-muted">{[l.origin, l.process, l.roastLevel].filter(Boolean).join(' · ')}</div>
                </div>
                <div className="order-last -mb-1 flex w-full items-center justify-end gap-1 border-t border-line/50 pt-1.5 sm:order-none sm:mb-0 sm:w-auto sm:border-0 sm:pt-0">
                  <label className="mr-auto flex cursor-pointer sm:mr-0 items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted hover:bg-line/40">
                    <input type="checkbox" checked={compare.includes(l.id)} onChange={(e) => setCompare((c) => (e.target.checked ? [...c, l.id].slice(-4) : c.filter((x) => x !== l.id)))} />
                    Bandingkan
                  </label>
                  <ShareLogButton log={l} />
                  <button className="rounded-lg p-1.5 text-muted hover:bg-line/40" onClick={() => setEditing(l)} aria-label="Edit"><Pencil size={15} /></button>
                  <button className="rounded-lg p-1.5 text-muted hover:bg-terracotta/10 hover:text-terracotta" onClick={() => setConfirmDel(l)} aria-label="Hapus"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {SCORE_KEYS.map(({ key, label }) => (
                  <div key={key} className="rounded-lg bg-white/60 px-1 py-1.5 text-center">
                    <div className="text-[10px] text-muted">{label}</div>
                    <div className="tabular font-semibold">{l.scores[key]}</div>
                  </div>
                ))}
              </div>
              {(l.flavor || l.aroma) && <p className="mt-2 text-sm"><b>Flavor:</b> {l.flavor} {l.aroma && <><b className="ml-2">Aroma:</b> {l.aroma}</>}</p>}
              {l.nextChange && <p className="mt-1 text-sm text-sage-dark"><b>Next brew:</b> {l.nextChange}</p>}
            </Card>
          ))}
        </div>
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <H2>Radar sensory</H2>
            <p className="text-xs text-muted">{compareLogs.length ? 'Membandingkan catatan terpilih (maks. 4).' : 'Catatan terbaru. Centang “Bandingkan” untuk overlay.'}</p>
            {(compareLogs.length ? compareLogs : logs.slice(0, 1)).length > 0 ? (
              <SensoryRadar series={(compareLogs.length ? compareLogs : logs.slice(0, 1)).map((l) => ({ name: `${l.coffeeName || 'Log'} (${methodById(l.methodId).name})`, scores: l.scores }))} height={320} />
            ) : (
              <div className="py-12 text-center text-sm text-muted">Belum ada data</div>
            )}
          </Card>
        </div>
      </div>

      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Hapus catatan?">
        <p className="text-sm text-muted">Catatan “{confirmDel?.coffeeName}” akan dihapus permanen dari perangkat ini.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDel(null)}>Batal</Button>
          <Button variant="primary" className="bg-terracotta" onClick={() => { setLogs((all) => all.filter((x) => x.id !== confirmDel!.id)); idbSet('photo:' + confirmDel!.id, undefined).catch(() => {}); setCompare((c) => c.filter((x) => x !== confirmDel!.id)); setConfirmDel(null) }}>Hapus</Button>
        </div>
      </Modal>
    </div>
  )
}

function LogForm({ log, onSave, onCancel }: { log: SensoryLog; onSave: (l: SensoryLog) => void; onCancel: () => void }) {
  const [l, setL] = useState(log)
  const p = (patch: Partial<SensoryLog>) => setL((x) => ({ ...x, ...patch }))
  const [wheel, setWheel] = useState(true)
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [photoDirty, setPhotoDirty] = useState(false)
  useEffect(() => { if (log.photo) idbGet<Blob>('photo:' + log.id).then((b) => b && setPhoto(b)).catch(() => {}) }, [log.id, log.photo])
  const submit = async () => {
    if (photoDirty) await idbSet('photo:' + l.id, photo ?? undefined).catch(() => {})
    onSave({ ...l, sample: false, photo: photoDirty ? (photo ? Date.now() : undefined) : l.photo })
  }
  const t = (k: keyof SensoryLog, label: string, ph?: string) => <TextField label={label} value={String(l[k] ?? '')} onChange={(v) => p({ [k]: v } as Partial<SensoryLog>)} placeholder={ph} />
  return (
    <Card className="mb-6 animate-fade-up p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <H2>{log.coffeeName ? 'Edit catatan' : 'Catatan seduh baru'}</H2>
        <button onClick={onCancel} className="rounded-lg p-1.5 text-muted hover:bg-line/40" aria-label="Tutup"><X size={18} /></button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sage-dark">Kopi</div>
            <BeanScan photo={photo} onPhoto={(b) => { setPhoto(b); setPhotoDirty(true) }} onApply={(f) => p(f)} />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {t('coffeeName', 'Coffee name', 'mis. Ethiopia Guji')}
              {t('origin', 'Origin')}
              {t('variety', 'Variety')}
              {t('process', 'Processing method', 'Washed / Natural / Honey')}
              <Select label="Roast level" value={l.roastLevel} onChange={(v) => p({ roastLevel: v })} options={['', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'].map((x) => ({ value: x, label: x || 'Pilih…' }))} />
              <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Roast date</span><input type="date" className="w-full rounded-xl border border-line bg-white/70 px-3 py-2 text-sm" value={l.roastDate} onChange={(e) => p({ roastDate: e.target.value })} /></label>
            </div>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sage-dark">Brewing</div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Select label="Method" value={l.methodId} onChange={(v) => p({ methodId: v })} options={METHODS.map((m) => ({ value: m.id, label: m.name }))} />
              {t('grinder', 'Grinder brand')}
              {t('grindSetting', 'Grind setting')}
              {t('brewTime', 'Total brew time', '2:55')}
              <NumField label="Dose" unit="g" value={l.dose} decimals={1} onChange={(v) => p({ dose: v, ratio: v > 0 ? Math.round((l.water / v) * 100) / 100 : l.ratio })} />
              <NumField label="Water" unit="g" value={l.water} decimals={0} onChange={(v) => p({ water: v, ratio: l.dose > 0 ? Math.round((v / l.dose) * 100) / 100 : l.ratio })} />
              <NumField label="Ratio 1:" value={l.ratio} decimals={2} onChange={(v) => p({ ratio: v })} />
              <NumField label="Temperature" unit="°C" value={l.temp} decimals={1} onChange={(v) => p({ temp: v })} />
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">Catatan sensory</span>
              <button type="button" onClick={() => setWheel((w) => !w)} className="text-xs font-medium text-sage-dark underline">{wheel ? 'Sembunyikan wheel' : 'Tampilkan wheel'}</button>
            </div>
            {wheel && <div className="mb-3"><FlavorHelper aroma={l.aroma} flavor={l.flavor} onAroma={(v) => p({ aroma: v })} onFlavor={(v) => p({ flavor: v })} /></div>}
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Aroma notes" value={l.aroma} onChange={(v) => p({ aroma: v })} placeholder="jasmine, lemon zest" />
              <TextField label="Flavor notes" value={l.flavor} onChange={(v) => p({ flavor: v })} placeholder="peach, honey, black tea" />
              <TextField label="Mouthfeel" value={l.mouthfeel} onChange={(v) => p({ mouthfeel: v })} placeholder="silky, tea-like, juicy" />
              <TextField label="Personal impression" value={l.impression} onChange={(v) => p({ impression: v })} />
              <TextField className="md:col-span-2" multiline label="What should I change next brew?" value={l.nextChange} onChange={(v) => p({ nextChange: v })} placeholder="Ubah satu variabel saja, mis. grind 1 klik lebih halus" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">Skor 1–5</div>
          {SCORE_KEYS.map(({ key, label }) => (
            <ScoreInput key={key} label={label} hint={SCORE_HINT[key]} value={l.scores[key]} onChange={(v) => p({ scores: { ...l.scores, [key]: v } })} />
          ))}
          <SensoryRadar series={[{ name: l.coffeeName || 'Brew', scores: l.scores }]} height={240} />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Batal</Button>
        <Button variant="primary" onClick={submit}><Save size={15} />Simpan catatan</Button>
      </div>
    </Card>
  )
}
