import { Download, FileSpreadsheet, NotebookPen, RotateCcw, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { methodById } from '../data/methods'
import { fmtRatio, fmtTime } from '../lib/calc'
import { HISTORY_HEADERS, downloadCSV, downloadText, downloadXlsx, historyRows } from '../lib/export'
import { exportAll, importAll } from '../lib/storage'
import { Button, Card, H2, LabelBadge, Modal, SectionTitle, Stat, cx } from '../components/ui'
import { MethodArt } from '../components/MethodArt'
import { useStore } from '../store'

export function HistoryPage() {
  const { history, setHistory, setLogDraft, navigate, setSelectedId, addRecipe, recipes } = useStore()
  const [confirm, setConfirm] = useState<string | 'all' | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const recent = history.slice(0, 12).reverse()
  const short = recent.filter((h) => h.recipe.targetMax < 3600)
  const inWin = history.filter((h) => h.totalSeconds >= h.recipe.targetMin && h.totalSeconds <= h.recipe.targetMax).length

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Jejak eksperimen" title="Brew History">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadCSV('v60-brew-history.csv', HISTORY_HEADERS, historyRows(history))}><Download size={15} />CSV</Button>
          <Button variant="outline" onClick={() => downloadXlsx('v60-brew-history.xlsx', 'Brew Log', HISTORY_HEADERS, historyRows(history))}><FileSpreadsheet size={15} />Excel</Button>
        </div>
      </SectionTitle>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total brew" value={history.length} accent />
        <Stat label="Dalam target window" value={history.length ? `${Math.round((inWin / history.length) * 100)}%` : '—'} />
        <Stat label="Metode berbeda" value={new Set(history.map((h) => h.recipe.methodId)).size} />
        <Stat label="Brew terakhir" value={history[0] ? new Date(history[0].startedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '—'} />
      </div>

      {short.length > 1 && (
        <Card className="mb-5 p-5">
          <H2 className="mb-1">Waktu brew vs target</H2>
          <p className="mb-3 text-xs text-muted">Brew singkat terakhir (detik). Area hijau = target window resep terakhir.</p>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={short.map((h, i) => ({ i: i + 1, name: h.recipe.name, t: h.totalSeconds }))} margin={{ left: -16, right: 8 }}>
                <CartesianGrid vertical={false} stroke="#E7DCCB" />
                <XAxis dataKey="i" tick={{ fontSize: 11, fill: '#7A6A5D' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7A6A5D' }} axisLine={false} tickLine={false} />
                <ReferenceArea y1={short[short.length - 1].recipe.targetMin} y2={short[short.length - 1].recipe.targetMax} fill="#7F9479" fillOpacity={0.15} />
                <Tooltip formatter={(v) => fmtTime(Number(v))} labelFormatter={(_, p) => p?.[0]?.payload?.name ?? ''} contentStyle={{ borderRadius: 12, border: '1px solid #E7DCCB', background: '#FBF8F2', fontSize: 12 }} />
                <Bar dataKey="t" fill="#3B2A20" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {history.length === 0 && <Card className="p-10 text-center text-sm text-muted">Belum ada brew. Tekan “Finish brew” di Timer untuk menyimpan sesi ke sini.</Card>}
      <div className="space-y-2">
        {history.map((h) => {
          const long = h.recipe.targetMax >= 3600
          const ok = h.totalSeconds >= h.recipe.targetMin && h.totalSeconds <= h.recipe.targetMax
          return (
            <Card key={h.id} className="flex flex-wrap items-center gap-4 p-4">
              <MethodArt id={h.recipe.methodId} className="h-12 w-12" bg={false} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{h.recipe.name}</span><LabelBadge label={h.recipe.label} /></div>
                <div className="text-xs text-muted">
                  {new Date(h.startedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} · {methodById(h.recipe.methodId).name} · {h.recipe.dose} g · {fmtRatio(h.recipe.ratio)} · {h.recipe.water} g · {h.recipe.temp}°C{h.recipe.grind ? ` · ${h.recipe.grind}` : ''}
                </div>
              </div>
              <div className="text-right">
                <div className="tabular font-display text-2xl font-semibold">{fmtTime(h.totalSeconds, long)}</div>
                <div className={cx('text-[11px] font-semibold', ok ? 'text-sage-dark' : 'text-terracotta')}>{ok ? 'Dalam target' : h.totalSeconds < h.recipe.targetMin ? 'Lebih cepat' : 'Lebih lama'} ({fmtTime(h.recipe.targetMin, long)}–{fmtTime(h.recipe.targetMax, long)})</div>
              </div>
              <div className="flex gap-1">
                <button className="rounded-lg p-2 text-muted hover:bg-line/40" title="Catat sensory" onClick={() => { setLogDraft({ methodId: h.recipe.methodId, recipeName: h.recipe.name, dose: h.recipe.dose, water: h.recipe.water, ratio: Math.round(h.recipe.ratio * 100) / 100, temp: h.recipe.temp, grindSetting: h.recipe.grind, brewTime: fmtTime(h.totalSeconds, long), createdAt: h.finishedAt }); navigate('log') }}><NotebookPen size={16} /></button>
                <button className="rounded-lg p-2 text-muted hover:bg-line/40" title="Brew lagi dengan resep ini" onClick={() => { const exists = recipes.find((r) => r.id === h.recipe.id); if (!exists) addRecipe({ ...h.recipe, builtIn: false, label: 'Custom Recipe' }); setSelectedId(h.recipe.id); navigate('timer') }}><RotateCcw size={16} /></button>
                <button className="rounded-lg p-2 text-muted hover:bg-terracotta/10 hover:text-terracotta" title="Hapus" onClick={() => setConfirm(h.id)}><Trash2 size={16} /></button>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-8 p-5">
        <H2 className="mb-1">Backup data</H2>
        <p className="mb-3 text-xs text-muted">Semua resep, catatan, history, dan playlist tersimpan di local storage browser ini. Simpan backup JSON untuk pindah perangkat.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadText(`v60-brew-lab-backup-${new Date().toISOString().slice(0, 10)}.json`, exportAll())}><Download size={15} />Export backup</Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3.5 py-2 text-sm font-medium hover:bg-paper">
            <Upload size={15} />Import backup
            <input type="file" accept="application/json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { importAll(await f.text()); setMsg('Backup dipulihkan. Memuat ulang…'); setTimeout(() => location.reload(), 800) } catch (err) { setMsg((err as Error).message) } }} />
          </label>
          {history.length > 0 && <Button variant="danger" onClick={() => setConfirm('all')}><Trash2 size={15} />Hapus semua history</Button>}
        </div>
        {msg && <p className="mt-2 text-sm text-sage-dark">{msg}</p>}
      </Card>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === 'all' ? 'Hapus semua history?' : 'Hapus sesi ini?'}>
        <p className="text-sm text-muted">Tindakan ini tidak bisa dibatalkan. Sensory Log tidak ikut terhapus.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(null)}>Batal</Button>
          <Button variant="primary" className="bg-terracotta" onClick={() => { setHistory((hs) => (confirm === 'all' ? [] : hs.filter((x) => x.id !== confirm))); setConfirm(null) }}>Hapus</Button>
        </div>
      </Modal>
    </div>
  )
}
