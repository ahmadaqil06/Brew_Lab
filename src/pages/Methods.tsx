import { Tip } from '../components/Beginner'
import { ArrowLeft, ArrowRight, GitCompare, Timer } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, METHODS, methodById } from '../data/methods'
import { TECHNIQUES } from '../data/techniques'
import { fmtTime, stageTargets } from '../lib/calc'
import { MethodArt } from '../components/MethodArt'
import { RecipeActions, RecipeEditor } from '../components/RecipeEditor'
import { SensoryRadar } from '../components/Radar'
import { Button, Card, H2, LabelBadge, Note, SectionTitle, cx } from '../components/ui'
import { useStore } from '../store'

export function Level({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-muted">{label}</span><span className="tabular font-semibold">{value}/5</span></div>
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <div key={i} className={cx('h-1.5 flex-1 rounded-full', i <= value ? 'bg-sage-dark' : 'bg-line')} />)}</div>
    </div>
  )
}

export function MethodsPage() {
  const { methodParam } = useStore()
  if (methodParam) return <MethodDetail key={methodParam} id={methodParam} />
  return <MethodsIndex />
}

function MethodsIndex() {
  const { navigate } = useStore()
  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Library" title="Brewing Methods">
        <Button variant="outline" onClick={() => navigate('compare')}><GitCompare size={15} />Bandingkan metode</Button>
      </SectionTitle>
      <Tip title="Mulai dari mana?">
        <p>Kuasai <b>Hario V60</b> dulu, lalu coba metode lain. <b>French Press</b> dan <b>Clever Dripper</b> paling mudah karena kopi cukup direndam, tanpa teknik menuang.</p>
      </Tip>

      <Card className="mb-8 overflow-x-auto p-5">
        <H2 className="mb-1">Peta klasifikasi</H2>
        <p className="mb-4 text-xs text-muted">Brewing principle → equipment → brewing style. Alat dan teknik menuang adalah pilihan terpisah.</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white/50 p-3">
              <div className="rounded-xl bg-espresso px-3 py-2 text-center text-xs font-semibold text-cream">{c.name}</div>
              <div className="mt-2 space-y-1.5">
                {METHODS.filter((m) => m.category === c.id).map((m) => (
                  <button key={m.id} onClick={() => navigate('methods', m.id)} className="block w-full rounded-lg bg-paper px-2.5 py-1.5 text-left text-xs font-medium shadow-soft transition hover:bg-sage-soft">{m.name}</button>
                ))}
              </div>
              {c.id === 'percolation' && (
                <div className="mt-2 rounded-lg border border-dashed border-caramel p-2 text-[10px] leading-snug text-roast">
                  <b>Pouring techniques:</b> {TECHNIQUES.map((t) => t.name).join(' · ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {CATEGORIES.map((c) => (
        <section key={c.id} className="mb-8">
          <H2>{c.name}</H2>
          <p className="mb-3 max-w-3xl text-sm text-muted">{c.desc}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {METHODS.filter((m) => m.category === c.id).map((m) => (
              <button key={m.id} onClick={() => navigate('methods', m.id)} className="group rounded-2xl border border-line/70 bg-paper p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
                <MethodArt id={m.id} className="mx-auto h-28 w-28 transition group-hover:scale-105" />
                <div className="mt-2 font-display text-lg font-semibold leading-tight">{m.name}</div>
                <div className="text-xs text-muted">{m.tagline}</div>
                <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-sage-dark">Buka <ArrowRight size={12} /></div>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function MethodDetail({ id }: { id: string }) {
  const { recipes, navigate, setSelectedId, logs, timer } = useStore()
  const m = methodById(id)
  const mine = recipes.filter((r) => r.methodId === m.id)
  const [rid, setRid] = useState<string | undefined>(mine[0]?.id)
  const recipe = mine.find((r) => r.id === rid) ?? mine[0]
  const methodLogs = logs.filter((l) => l.methodId === m.id)
  const cat = CATEGORIES.find((c) => c.id === m.category)!
  const longBrew = recipe ? recipe.targetMax >= 3600 : false

  const select = (v: string) => {
    if (v.startsWith('__first:')) setRid(recipes.find((r) => r.methodId === m.id && r.id !== rid)?.id)
    else setRid(v)
  }

  return (
    <div className="animate-fade-up">
      <button className="mb-4 flex items-center gap-1 text-sm font-medium text-muted hover:text-espresso" onClick={() => navigate('methods')}><ArrowLeft size={15} />Semua metode</button>
      <Card className="mb-5 grid gap-6 p-6 md:grid-cols-[220px_1fr]">
        <MethodArt id={m.id} className="mx-auto h-52 w-52" />
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-dark">{cat.name}</div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">{m.name}</h1>
          <p className="text-sm text-muted">{m.tagline}</p>
          <p className="mt-3 max-w-3xl leading-relaxed text-charcoal">{m.principle}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <span><b>Brew time:</b> {m.brewTime}</span>
            <span><b>Yield:</b> {m.yieldText}</span>
          </div>
        </div>
      </Card>

      <div className="mb-5 grid gap-5 md:grid-cols-3">
        <Card className="p-5">
          <H2 className="mb-2">Peralatan</H2>
          <ul className="space-y-1 text-sm">{m.equipment.map((e) => <li key={e} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel" />{e}</li>)}</ul>
        </Card>
        <Card className="p-5">
          <H2 className="mb-2">Variabel</H2>
          <div className="flex flex-wrap gap-1.5">{m.variables.map((v) => <span key={v} className="rounded-full bg-sage-soft px-2.5 py-1 text-xs font-medium text-sage-dark">{v}</span>)}</div>
        </Card>
        <Card className="space-y-3 p-5">
          <H2>Sensory expectation</H2>
          <Level label="Body" value={m.sensory.body} />
          <Level label="Acidity perception" value={m.sensory.acidity} />
          <Level label="Clarity" value={m.sensory.clarity} />
          <p className="text-xs text-charcoal">{m.sensory.text}</p>
          <p className="text-[11px] text-muted">Indikatif. Hasil aktual dipengaruhi bean, roast, grinder, air, dan resep.</p>
        </Card>
      </div>

      {recipe && (
        <>
          <Card className="mb-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <H2>Resep {m.name}</H2>
                <p className="text-xs text-muted">Baseline, Reference Recipe, dan Custom Recipe. Semua bisa diubah, disimpan, dan di-duplicate.</p>
              </div>
              <Button variant="primary" onClick={() => { setSelectedId(recipe.id); navigate('timer') }} disabled={timer.status === 'running'}><Timer size={15} />Brew dengan timer</Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {mine.map((r) => (
                <button key={r.id} onClick={() => setRid(r.id)} className={cx('rounded-xl border px-3 py-2 text-left transition', r.id === recipe.id ? 'border-sage bg-sage-soft' : 'border-line bg-white/50 hover:bg-white')}>
                  <div className="text-sm font-semibold">{r.name}</div>
                  <LabelBadge label={r.label} />
                </button>
              ))}
            </div>
            <div className="mt-4"><RecipeActions recipe={recipe} onSelect={select} /></div>
          </Card>

          <Card className="mb-5 p-5">
            <H2 className="mb-3">Step-by-step</H2>
            <ol className="relative space-y-3 border-l-2 border-line pl-5">
              {stageTargets(recipe, m.calcType).map((s) => (
                <li key={s.stage.id}>
                  <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-paper bg-sage-dark" />
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="tabular rounded-md bg-espresso px-1.5 py-0.5 text-xs font-semibold text-cream">{fmtTime(s.stage.start, longBrew)}</span>
                    <span className="font-semibold">{s.stage.name}</span>
                    {s.cumulative !== null && <span className="tabular text-sm text-sage-dark">→ {s.cumulative} g (+{s.increment} g)</span>}
                    {s.stage.valve && <span className={cx('rounded-full px-2 text-[10px] font-semibold uppercase', s.stage.valve === 'open' ? 'bg-sage-soft text-sage-dark' : 'bg-terracotta/15 text-terracotta')}>valve {s.stage.valve}{s.stage.phase ? ` · ${s.stage.phase}` : ''}</span>}
                  </div>
                  {s.stage.note && <p className="text-sm text-muted">{s.stage.note}</p>}
                </li>
              ))}
            </ol>
          </Card>

          <RecipeEditor recipe={recipe} onStartTimer={() => { setSelectedId(recipe.id); navigate('timer') }} />
        </>
      )}

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card className="p-5">
          <H2 className="mb-3">Troubleshooting</H2>
          <div className="space-y-2">
            {m.troubleshooting.map((t) => (
              <div key={t.symptom} className="rounded-xl bg-white/60 p-3">
                <div className="text-sm font-semibold">{t.symptom}</div>
                <div className="text-sm text-sage-dark">Uji: {t.tryThis}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted">Ubah satu variabel per brew agar penyebabnya bisa dikenali.</p>
        </Card>
        <Card className="p-5">
          <H2 className="mb-1">Sensory comparison</H2>
          <p className="mb-2 text-xs text-muted">Catatan Sensory Log untuk {m.name} (maks. 4 terbaru).</p>
          {methodLogs.length ? (
            <SensoryRadar series={methodLogs.slice(0, 4).map((l) => ({ name: `${l.coffeeName} · ${l.recipeName}`, scores: l.scores }))} />
          ) : (
            <Note>Belum ada catatan untuk metode ini. Selesaikan brew di Timer lalu catat hasilnya.</Note>
          )}
        </Card>
      </div>
    </div>
  )
}
