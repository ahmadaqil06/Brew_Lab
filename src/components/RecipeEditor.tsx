import { FieldHelp } from './Beginner'
import { ArrowDown, ArrowUp, Copy, Lock, Pencil, Plus, RotateCcw, Save, Timer, Trash2, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { methodById } from '../data/methods'
import { TECHNIQUES, techniqueById } from '../data/techniques'
import {
  beverageYield, changeDose, changeHotWater, changeIce, changeRatio, changeWater, coldBrewCalc, coldDripCalc,
  dripRateFromHours, fmtRatio, fmtTime, icedSplit, parseTime, round, stageTargets, uid,
} from '../lib/calc'
import type { Recipe, Stage, StageAction } from '../lib/types'
import { useStore } from '../store'
import { Button, Card, H2, InlinePanel, LabelBadge, Note, NumField, Segmented, Select, Stat, TextField, cx } from './ui'

const ACTIONS: { value: StageAction; label: string }[] = [
  { value: 'bloom', label: 'Bloom' }, { value: 'pour', label: 'Pour' }, { value: 'wait', label: 'Wait' }, { value: 'stir', label: 'Stir' },
  { value: 'swirl', label: 'Swirl' }, { value: 'steep', label: 'Steep' }, { value: 'valveClose', label: 'Valve close' }, { value: 'valveOpen', label: 'Valve open' },
  { value: 'plunge', label: 'Plunge / press' }, { value: 'drawdown', label: 'Drawdown' }, { value: 'filter', label: 'Filter' }, { value: 'heat', label: 'Heat' },
  { value: 'drip', label: 'Drip' }, { value: 'serve', label: 'Serve / finish' },
]

function TimeInput({ value, onChange, hours }: { value: number; onChange: (v: number) => void; hours?: boolean }) {
  const [txt, setTxt] = useState<string | null>(null)
  const bad = txt !== null && parseTime(txt) === null
  return (
    <input
      className={cx('tabular w-[84px] rounded-lg border bg-white/70 px-2 py-1.5 text-sm font-semibold outline-none focus:border-sage', bad ? 'border-terracotta' : 'border-line')}
      value={txt ?? fmtTime(value, hours)}
      onFocus={() => setTxt(fmtTime(value, hours))}
      onChange={(e) => {
        setTxt(e.target.value)
        const v = parseTime(e.target.value)
        if (v !== null) onChange(v)
      }}
      onBlur={() => setTxt(null)}
      title="Format m:ss atau h:mm:ss"
      aria-label="Waktu mulai"
    />
  )
}

export function RecipeActions({ recipe, onSelect }: { recipe: Recipe; onSelect: (id: string) => void }) {
  const { duplicateRecipe, deleteRecipe, resetRecipe, upsertRecipe } = useStore()
  const [modal, setModal] = useState<null | 'save' | 'rename' | 'delete' | 'reset'>(null)
  const [name, setName] = useState('')
  const [revert, setRevert] = useState(true)
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <Button variant="primary" onClick={() => { setName(`${recipe.name.replace(/ \(contoh awal\)| \(referensi publik\)/, '')} — custom`); setModal('save') }}><Save size={15} />Save as custom</Button>
        <Button variant="outline" onClick={() => onSelect(duplicateRecipe(recipe).id)} title="Duplicate"><Copy size={15} />Duplicate</Button>
        <Button variant="outline" onClick={() => { setName(recipe.name); setModal('rename') }} title="Rename"><Pencil size={15} />Rename</Button>
        {recipe.builtIn ? (
          <Button variant="outline" onClick={() => setModal('reset')} title="Reset to default"><RotateCcw size={15} />Reset to default</Button>
        ) : (
          <Button variant="danger" onClick={() => setModal('delete')} title="Delete"><Trash2 size={15} />Delete</Button>
        )}
      </div>
      <InlinePanel open={modal === 'save' || modal === 'rename'} onClose={() => setModal(null)} title={modal === 'save' ? 'Simpan sebagai Custom Recipe' : 'Rename recipe'}>
        <form onSubmit={(e) => { e.preventDefault(); (e.currentTarget.parentElement?.querySelector('[data-submit]') as HTMLButtonElement | null)?.click() }}>
          <TextField label="Nama resep" value={name} onChange={setName} />
        </form>
        {modal === 'save' && recipe.builtIn && (
          <label className="mt-3 flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={revert} onChange={(e) => setRevert(e.target.checked)} />
            Kembalikan “{recipe.name}” ke nilai default setelah disalin
          </label>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setModal(null)}>Batal</Button>
          <Button
            data-submit
            variant="primary"
            disabled={!name.trim()}
            onClick={() => {
              if (modal === 'save') {
                const copy = duplicateRecipe(recipe, name.trim())
                if (recipe.builtIn && revert) resetRecipe(recipe.id)
                onSelect(copy.id)
              }
              else upsertRecipe({ ...recipe, name: name.trim() })
              setModal(null)
            }}
          >
            Simpan
          </Button>
        </div>
      </InlinePanel>
      <InlinePanel open={modal === 'delete'} onClose={() => setModal(null)} title="Hapus resep?">
        <p className="text-sm text-muted">“{recipe.name}” akan dihapus dari perangkat ini.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setModal(null)}>Batal</Button>
          <Button variant="primary" className="bg-terracotta hover:bg-terracotta/90" onClick={() => { const m = recipe.methodId; deleteRecipe(recipe.id); setModal(null); onSelect(`__first:${m}`) }}>Hapus</Button>
        </div>
      </InlinePanel>
      <InlinePanel open={modal === 'reset'} onClose={() => setModal(null)} title="Reset ke nilai default?">
        <p className="text-sm text-muted">Semua perubahan pada “{recipe.name}” dikembalikan ke nilai bawaan.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setModal(null)}>Batal</Button>
          <Button variant="primary" onClick={() => { resetRecipe(recipe.id); setModal(null) }}>Reset</Button>
        </div>
      </InlinePanel>
    </>
  )
}

export function RecipeEditor({ recipe, onStartTimer }: { recipe: Recipe; onStartTimer?: () => void }) {
  const { upsertRecipe } = useStore()
  const method = methodById(recipe.methodId)
  const ct = method.calcType
  const set = (r: Recipe) => upsertRecipe(r)
  const patch = (p: Partial<Recipe>) => set({ ...recipe, ...p })
  const iced = ct === 'japaneseIced' || ct === 'aeroIced'
  const stages = stageTargets(recipe, ct)
  const showBloom = recipe.stages.some((s) => s.action === 'bloom' && s.targetPct !== null)
  const isHours = ct === 'coldBrew' || ct === 'coldDrip'

  const updateStage = (id: string, p: Partial<Stage>) => patch({ stages: recipe.stages.map((s) => (s.id === id ? { ...s, ...p } : s)) })
  const moveStage = (i: number, d: number) => {
    const arr = [...recipe.stages]
    const j = i + d
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    patch({ stages: arr })
  }
  const addStage = () => {
    const last = recipe.stages[recipe.stages.length - 1]
    patch({ stages: [...recipe.stages, { id: uid(), name: 'New stage', start: (last?.start ?? 0) + 30, targetPct: null, action: 'wait', note: '' }] })
  }
  const applyTechnique = (tid: string) => {
    const t = techniqueById(tid)
    if (!t) return
    patch({ technique: tid, stages: t.template.map((s) => ({ ...s, id: uid() })), bloomRatio: tid === 'hoffmann' ? 2 : recipe.bloomRatio, bloomMode: tid === '46' ? 'pct' : 'dose' })
  }

  return (
    <div className="space-y-5">
      {/* ---------- Core variables ---------- */}
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <H2>Variabel brewing</H2>
            <p className="text-xs text-muted">Semua angka bisa diedit dan tersimpan otomatis di perangkat ini.</p>
          </div>
          <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
            <span className="text-xs text-muted"><Lock size={12} className="mr-1 inline" />Pertahankan:</span>
            <Segmented
              className="flex w-full sm:inline-flex sm:w-auto"
              value={recipe.lock}
              onChange={(v) => patch({ lock: v })}
              options={[{ value: 'dose', label: 'Lock Coffee Dose' }, { value: 'water', label: iced ? 'Lock Total (hot + ice)' : 'Lock Total Water' }]}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div><NumField label="Coffee dose" unit="g" value={recipe.dose} step={0.5} decimals={1} onChange={(v) => set(changeDose(recipe, v))} locked={recipe.lock === 'dose'} onLock={() => patch({ lock: 'dose' })} /><FieldHelp>Berat kopi bubuk. Ubah ini, air ikut menyesuaikan.</FieldHelp></div>
          <div><NumField label={iced ? 'Total brew ratio 1:' : 'Brew ratio 1:'} value={recipe.ratio} step={0.1} decimals={4} onChange={(v) => v > 0 && set(changeRatio(recipe, v))} hint={fmtRatio(recipe.ratio)} /><FieldHelp>1 g kopi : sekian g air. Angka besar = kopi lebih ringan.</FieldHelp></div>
          <div><NumField label={iced ? 'Total water (hot + ice)' : 'Total water'} unit="g" value={recipe.water} step={5} decimals={0} onChange={(v) => set(changeWater(recipe, v))} locked={recipe.lock === 'water'} onLock={() => patch({ lock: 'water' })} /><FieldHelp>Total air yang dituang. 1 g = 1 ml.</FieldHelp></div>
          <div><NumField label="Water temperature" unit="°C" value={recipe.temp} step={1} decimals={1} max={100} onChange={(v) => patch({ temp: v })} /><FieldHelp>Air mendidih didiamkan ±30–60 detik ≈ 92–94°C.</FieldHelp></div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="col-span-2"><TextField label="Grind setting (free text)" value={recipe.grind} onChange={(v) => patch({ grind: v })} placeholder="mis. 22 klik / medium-fine" /><FieldHelp>Catat setelan grinder-mu. Untuk V60 mulai dari sekasar garam dapur.</FieldHelp></div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Target brew time (min)</span>
            <TimeInput value={recipe.targetMin} onChange={(v) => patch({ targetMin: v })} hours={isHours} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Target brew time (max)</span>
            <TimeInput value={recipe.targetMax} onChange={(v) => patch({ targetMax: v })} hours={isHours} />
          </label>
        </div>

        {/* Method-specific inputs */}
        {iced && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <NumField label="Hot water" unit="g" value={icedSplit(recipe).hot} decimals={0} step={5} onChange={(v) => set(changeHotWater(recipe, v))} />
            <NumField label="Ice weight" unit="g" value={icedSplit(recipe).ice} decimals={0} step={5} onChange={(v) => set(changeIce(recipe, v))} />
            <NumField label="Ice % of total" unit="%" value={recipe.icePct ?? 40} decimals={1} max={90} onChange={(v) => patch({ icePct: v })} />
            <NumField label="Es mencair saat selesai" unit="%" value={recipe.meltPct ?? 70} decimals={0} max={100} onChange={(v) => patch({ meltPct: v })} hint="Perkiraan, untuk estimasi" />
            {ct === 'aeroIced' && <NumField label="Plunge time" unit="s" value={recipe.plungeTime ?? 30} decimals={0} onChange={(v) => patch({ plungeTime: v })} />}
          </div>
        )}
        {ct === 'immersion' && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Steep time</span><TimeInput value={recipe.steepTime ?? 240} onChange={(v) => patch({ steepTime: v })} /></label>
            <NumField label="Plunge / drain time" unit="s" value={recipe.plungeTime ?? 0} decimals={0} onChange={(v) => patch({ plungeTime: v })} />
            <TextField label="Agitation" value={recipe.agitation ?? ''} onChange={(v) => patch({ agitation: v })} />
            <TextField label="Filter type" value={recipe.filterType ?? ''} onChange={(v) => patch({ filterType: v })} />
          </div>
        )}
        {ct === 'hybrid' && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <NumField label="Plunge time (AeroPress)" unit="s" value={recipe.plungeTime ?? 0} decimals={0} onChange={(v) => patch({ plungeTime: v })} />
            <TextField label="Filter type" value={recipe.filterType ?? ''} onChange={(v) => patch({ filterType: v })} />
          </div>
        )}
        {ct === 'coldBrew' && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Mode</span>
              <Segmented value={recipe.mode ?? 'concentrate'} onChange={(v) => patch({ mode: v })} options={[{ value: 'concentrate', label: 'Concentrate' }, { value: 'rtd', label: 'Ready-to-drink' }]} />
            </label>
            <NumField label="Dilution (bagian air per 1 konsentrat)" value={recipe.dilution ?? 1} step={0.25} decimals={2} onChange={(v) => patch({ dilution: v })} hint={`1 : ${recipe.dilution ?? 1}`} />
            <NumField
              label="Steeping duration"
              unit="jam"
              value={round((recipe.stages.find((s) => s.action === 'filter')?.start ?? 14 * 3600) / 3600, 2)}
              decimals={2}
              step={0.5}
              onChange={(h) => {
                const f = recipe.stages.find((s) => s.action === 'filter')
                if (!f) return
                const delta = h * 3600 - f.start
                const fi = recipe.stages.indexOf(f)
                patch({
                  stages: recipe.stages.map((s, i) => (i >= fi ? { ...s, start: Math.max(0, Math.round(s.start + delta)) } : s)),
                  targetMin: Math.round(h * 3600 + (recipe.filterMinutes ?? 15) * 60),
                  targetMax: Math.max(recipe.targetMax, Math.round(h * 3600 + (recipe.filterMinutes ?? 15) * 60)),
                })
              }}
            />
            <NumField label="Filtration time" unit="menit" value={recipe.filterMinutes ?? 15} decimals={0} onChange={(v) => patch({ filterMinutes: v })} />
          </div>
        )}
        {ct === 'coldDrip' && (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
            <NumField label="Drip rate" unit="tetes/10 s" value={recipe.dripRate ?? 10} decimals={1} step={0.5} onChange={(v) => patch({ dripRate: v })} hint={`≈ ${round((recipe.dripRate ?? 10) / 10, 2)} tetes/detik`} />
            <NumField label="Berat per tetes" unit="g" value={recipe.dropWeight ?? 0.05} decimals={3} step={0.005} onChange={(v) => patch({ dropWeight: v })} />
            <NumField label="Total dripping time" unit="jam" value={round(coldDripCalc(recipe).minutes / 60, 2)} decimals={2} step={0.25} onChange={(h) => patch({ dripRate: dripRateFromHours(recipe, h) })} hint="Ubah untuk menghitung drip rate" />
            <div className="flex items-end">
              <Button variant="soft" className="w-full" onClick={() => {
                const sec = coldDripCalc(recipe).seconds + (recipe.stages.find((s) => s.action === 'drip')?.start ?? 0)
                const fin = recipe.stages.find((s) => s.action === 'serve')
                patch({ targetMin: Math.round(sec * 0.92), targetMax: Math.round(sec * 1.08), stages: fin ? recipe.stages.map((s) => (s.id === fin.id ? { ...s, start: sec } : s)) : recipe.stages })
              }}><Timer size={15} />Sinkronkan timer</Button>
            </div>
          </div>
        )}
        {showBloom && ct !== 'coldDrip' && (
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">Bloom dihitung dari</span>
              <Segmented value={recipe.bloomMode} onChange={(v) => patch({ bloomMode: v })} options={[{ value: 'dose', label: 'Bloom ratio × dose' }, { value: 'pct', label: '% dari air' }]} />
            </label>
            {recipe.bloomMode === 'dose' && <NumField className="w-40" label="Bloom ratio" unit="× dose" value={recipe.bloomRatio} step={0.5} decimals={2} onChange={(v) => patch({ bloomRatio: v })} />}
          </div>
        )}
      </Card>

      {/* ---------- Results ---------- */}
      <Results recipe={recipe} />

      {/* ---------- Technique (percolation only) ---------- */}
      {method.usesTechniques && (
        <Card className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 sm:flex-1">
              <H2>Pouring technique</H2>
              <p className="text-xs text-muted">Alat ({method.name}) dan teknik menuang adalah dua pilihan berbeda. Pilih teknik untuk mengisi template tahap.</p>
            </div>
            <Select
              className="w-full sm:w-64"
              value={recipe.technique ?? ''}
              onChange={(v) => applyTechnique(v)}
              options={[{ value: '', label: 'Pilih teknik…' }, ...TECHNIQUES.map((t) => ({ value: t.id, label: t.name }))]}
            />
          </div>
          {techniqueById(recipe.technique) && (
            <p className="mt-3 text-sm leading-relaxed text-charcoal">
              <Wand2 size={14} className="mr-1 inline text-sage-dark" />
              {techniqueById(recipe.technique)!.desc} <span className="text-muted">Agitasi: {techniqueById(recipe.technique)!.agitation}.</span>
            </p>
          )}
        </Card>
      )}

      {/* ---------- Stages ---------- */}
      <Card className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <H2>{ct === 'hybrid' ? 'Tahap immersion & percolation' : ct === 'percolation' || iced ? 'Dynamic pouring calculator' : 'Tahapan brewing'}</H2>
            <p className="text-xs text-muted">
              {iced ? 'Target dihitung dari hot water, bukan total dengan es. ' : ''}Target kumulatif berubah otomatis mengikuti total air. Timer membaca tahap ini.
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
            <Button variant="outline" onClick={addStage}><Plus size={15} />Tambah tahap</Button>
            {onStartTimer && <Button variant="primary" onClick={onStartTimer}><Timer size={15} />Buka di Timer</Button>}
          </div>
        </div>
        {(() => {
          const rows = stages.map((sc, i) => {
            const s = sc.stage
            const bloomByDose = s.action === 'bloom' && recipe.bloomMode === 'dose'
            const time = <TimeInput value={s.start} onChange={(v) => updateStage(s.id, { start: v })} hours={isHours} />
            const names = (
              <>
                <input className="w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-1.5 font-medium outline-none hover:border-line focus:border-sage focus:bg-white/70 md:min-w-[140px]" value={s.name} onChange={(e) => updateStage(s.id, { name: e.target.value })} aria-label="Nama tahap" />
                <textarea rows={1} className="block w-full min-w-0 resize-none rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs leading-snug text-muted outline-none [field-sizing:content] hover:border-line focus:border-sage focus:bg-white/70" value={s.note} placeholder="Instruksi…" onChange={(e) => updateStage(s.id, { note: e.target.value })} aria-label="Instruksi tahap" />
                {sc.warning && <div className="px-2 text-[11px] font-medium text-terracotta">⚠ {sc.warning}</div>}
              </>
            )
            const action = (
              <select className="rounded-lg border border-line bg-white/70 px-2 py-1.5 text-xs" value={s.action} onChange={(e) => updateStage(s.id, { action: e.target.value as StageAction })} aria-label="Aksi">
                {ACTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            )
            const valve = ct === 'hybrid' && (
              <div className="flex flex-wrap gap-1 md:flex-col">
                <select className="rounded-lg border border-line bg-white/70 px-2 py-1 text-xs" value={s.valve ?? 'open'} onChange={(e) => updateStage(s.id, { valve: e.target.value as 'open' | 'closed' })}>
                  <option value="open">Valve open</option>
                  <option value="closed">Valve closed</option>
                </select>
                <select className="rounded-lg border border-line bg-white/70 px-2 py-1 text-xs" value={s.phase ?? 'percolation'} onChange={(e) => updateStage(s.id, { phase: e.target.value as 'immersion' | 'percolation' })}>
                  <option value="percolation">Percolation</option>
                  <option value="immersion">Immersion</option>
                </select>
              </div>
            )
            const pct = s.targetPct === null ? (
              <button className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-line/50" onClick={() => updateStage(s.id, { targetPct: 100 })}>+ air</button>
            ) : bloomByDose ? (
              <span className="tabular text-xs text-muted" title="Bloom dihitung dari dose × bloom ratio">{sc.pct}% (×dose)</span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <input className="tabular w-16 rounded-lg border border-line bg-white/70 px-2 py-1.5 text-right text-sm" inputMode="decimal" value={s.targetPct} onChange={(e) => { const v = parseFloat(e.target.value); if (Number.isFinite(v) && v >= 0 && v <= 100) updateStage(s.id, { targetPct: v }) }} aria-label="Persen kumulatif" />
                <span className="text-xs text-muted">%</span>
                <button className="text-xs text-muted hover:text-terracotta" title="Tanpa air" onClick={() => updateStage(s.id, { targetPct: null })}>×</button>
              </span>
            )
            const cum = sc.cumulative !== null ? `${sc.cumulative} g` : '—'
            const inc = sc.increment !== null ? `+${sc.increment} g` : ''
            const tools = (
              <div className="flex">
                <button className="rounded p-1 text-muted hover:bg-line/50" onClick={() => moveStage(i, -1)} aria-label="Naik"><ArrowUp size={14} /></button>
                <button className="rounded p-1 text-muted hover:bg-line/50" onClick={() => moveStage(i, 1)} aria-label="Turun"><ArrowDown size={14} /></button>
                <button className="rounded p-1 text-muted hover:bg-terracotta/10 hover:text-terracotta" onClick={() => patch({ stages: recipe.stages.filter((x) => x.id !== s.id) })} aria-label="Hapus tahap"><Trash2 size={14} /></button>
              </div>
            )
            return { s, time, names, action, valve, pct, cum, inc, tools }
          })
          return (
            <>
              {/* mobile: one card per stage */}
              <div className="space-y-2.5 md:hidden">
                {rows.map((r, i) => (
                  <div key={r.s.id} className="rounded-xl border border-line/70 bg-white/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-line/60 text-[11px] font-semibold">{i + 1}</span>
                        {r.time}
                      </div>
                      {r.tools}
                    </div>
                    <div className="-mx-2 mt-1">{r.names}</div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">{r.action}{r.valve}{r.pct}</div>
                    <div className="mt-2 flex items-baseline justify-between rounded-lg bg-paper px-3 py-2">
                      <span className="text-[11px] uppercase tracking-wider text-muted">Target kumulatif</span>
                      <span className="tabular"><b className="text-base">{r.cum}</b> <span className="ml-1 text-sm text-sage-dark">{r.inc}</span></span>
                    </div>
                  </div>
                ))}
              </div>
              {/* tablet & desktop: table */}
              <div className="-mx-5 hidden overflow-x-auto px-5 md:block">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
                      <th className="py-2 pr-2 font-medium">Mulai</th>
                      <th className="py-2 pr-2 font-medium">Tahap</th>
                      <th className="py-2 pr-2 font-medium">Aksi</th>
                      {ct === 'hybrid' && <th className="py-2 pr-2 font-medium">Valve / fase</th>}
                      <th className="py-2 pr-2 text-right font-medium">% kumulatif</th>
                      <th className="py-2 pr-2 text-right font-medium">Target kumulatif</th>
                      <th className="py-2 pr-2 text-right font-medium">Tambahan</th>
                      <th className="py-2 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.s.id} className="border-b border-line/60 align-top last:border-0">
                        <td className="py-2 pr-2">{r.time}</td>
                        <td className="py-2 pr-2">{r.names}</td>
                        <td className="py-2 pr-2">{r.action}</td>
                        {ct === 'hybrid' && <td className="py-2 pr-2">{r.valve}</td>}
                        <td className="py-2 pr-2 text-right">{r.pct}</td>
                        <td className="tabular py-2 pr-2 text-right text-base font-semibold">{r.cum}</td>
                        <td className="tabular py-2 pr-2 text-right text-sage-dark">{r.inc}</td>
                        <td className="py-2">{r.tools}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )
        })()}
        <TextField className="mt-4" label="Catatan resep" multiline value={recipe.notes} onChange={(v) => patch({ notes: v })} />
      </Card>
    </div>
  )
}

export function Results({ recipe }: { recipe: Recipe }) {
  const method = methodById(recipe.methodId)
  const ct = method.calcType
  if (ct === 'japaneseIced' || ct === 'aeroIced') {
    const s = icedSplit(recipe)
    return (
      <Card className="p-5">
        <H2 className="mb-3">Ice dilution calculator</H2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Hot brew water" value={s.hot} unit="g" hint={`Hot ratio 1:${round(s.hotRatio, 2)}`} accent />
          <Stat label="Ice weight" value={s.ice} unit="g" hint={`${round(s.icePct, 1)}% dari total`} />
          <Stat label="Final beverage (teoretis)" value={s.finalTheoretical} unit="g" hint="Hot water + ice" />
          <Stat label="Total brew ratio" value={fmtRatio(s.totalRatio)} hint="Dose : (hot + ice)" />
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <Stat label="Estimasi di gelas (es cair penuh)" value={s.finalInCup} unit="g" hint={`Dikurangi ±${s.retained} g air tertahan di ampas`} />
          <Stat label="Cairan saat brewing selesai" value={s.liquidAtFinish} unit="g" hint={`Asumsi ${recipe.meltPct ?? 70}% es sudah cair`} />
          <Stat label="Es belum cair" value={s.unmeltedAtFinish} unit="g" hint="Masih berupa es di server" />
        </div>
        <div className="mt-3"><Note>Rumus dasar: <b>Final Beverage Weight = Hot Brew Water + Ice Weight</b>. Saat brewing selesai, sebagian es biasanya belum mencair, sehingga berat cairan saat itu lebih kecil dari estimasi akhir. Sebagian air juga tertahan di ampas kopi.</Note></div>
      </Card>
    )
  }
  if (ct === 'coldBrew') {
    const c = coldBrewCalc(recipe)
    return (
      <Card className="p-5">
        <H2 className="mb-3">Cold brew & dilution</H2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Brew ratio" value={fmtRatio(recipe.ratio)} accent />
          <Stat label={c.isConc ? 'Yield konsentrat' : 'Yield siap minum'} value={c.yieldConc} unit="g" hint={`Air − ${recipe.absorption}× dose (estimasi)`} />
          <Stat label="Air untuk dilusi" value={c.dilutionWater} unit="g" hint={c.isConc ? `1 : ${c.dil}` : 'Ready-to-drink'} />
          <Stat label="Minuman akhir" value={c.final} unit="g" hint={`Ratio efektif 1:${round(c.effectiveRatio, 1)}`} />
        </div>
      </Card>
    )
  }
  if (ct === 'coldDrip') {
    const c = coldDripCalc(recipe)
    return (
      <Card className="p-5">
        <H2 className="mb-3">Cold drip</H2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Air menetes" value={round(c.dripWater)} unit="g" hint={`Pre-wet ${c.prewetG} g`} accent />
          <Stat label="Flow" value={c.gPerMin} unit="g/menit" />
          <Stat label="Total dripping time" value={fmtTime(c.seconds, true)} hint="h:mm:ss (estimasi)" />
          <Stat label="Final beverage yield" value={c.yieldG} unit="g" hint={`Air − ${recipe.absorption}× dose`} />
        </div>
      </Card>
    )
  }
  const st = stageTargets(recipe, ct)
  const pours = st.filter((s) => s.cumulative !== null)
  return (
    <Card className="p-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total water" value={round(recipe.water)} unit="g" hint={`${round(recipe.dose, 1)} g × ${round(recipe.ratio, 4)}`} accent />
        <Stat label="Brew ratio" value={fmtRatio(recipe.ratio)} hint="Total water ÷ dose" />
        <Stat label="Estimasi beverage" value={beverageYield(recipe)} unit="g" hint={`Air − ${recipe.absorption}× dose tertahan`} />
        <Stat label="Target time" value={`${fmtTime(recipe.targetMin)}–${fmtTime(recipe.targetMax)}`} />
      </div>
      {pours.length > 1 && (
        <div className="mt-4">
          <div className="flex h-9 overflow-hidden rounded-xl bg-line/40">
            {pours.map((p, i) => (
              <div
                key={p.stage.id}
                className="flex items-center justify-center border-r border-paper text-[11px] font-semibold text-white transition-all duration-500 last:border-0"
                style={{ width: `${((p.increment ?? 0) / Math.max(1, recipe.water)) * 100}%`, background: ['#7F9479', '#C89B5E', '#C0714F', '#8A5A3C', '#56704F', '#B58DA0'][i % 6] }}
                title={`${p.stage.name}: +${p.increment} g`}
              >
                {(p.increment ?? 0) / Math.max(1, recipe.water) > 0.09 ? `+${p.increment}` : ''}
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
            {pours.map((p) => <span key={p.stage.id} className="tabular">{fmtTime(p.stage.start)} {p.stage.name}: <b className="text-espresso">{p.cumulative} g</b></span>)}
          </div>
        </div>
      )}
    </Card>
  )
}

export function RecipeHeader({ recipe }: { recipe: Recipe }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <LabelBadge label={recipe.label} />
      {recipe.label !== 'Custom Recipe' && <span className="text-xs text-muted">Titik awal eksperimen, bukan standar universal.</span>}
    </div>
  )
}
