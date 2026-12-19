import { BookmarkPlus, NotebookPen, Timer, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BUILTIN_RECIPES, methodById } from '../data/methods'
import { fmtTime, stageTargets, uid } from '../lib/calc'
import { decodeShare } from '../lib/share'
import type { Recipe } from '../lib/types'
import { MethodArt } from '../components/MethodArt'
import { SCORE_KEYS, SensoryRadar } from '../components/Radar'
import { Button, Card, H2, Note, SectionTitle } from '../components/ui'
import { useStore } from '../store'

export function SharedPage() {
  const { methodParam, setLogs, logs, addRecipe, recipes, setSelectedId, navigate } = useStore()
  const payload = useMemo(() => (methodParam ? decodeShare(methodParam) : null), [methodParam])
  const [saved, setSaved] = useState<{ log?: boolean; recipeId?: string }>({})

  const recipe: Recipe | null = useMemo(() => {
    if (!payload) return null
    const l = payload.log
    const name = payload.recipe?.name ?? (l.recipeName || 'Resep')
    if (payload.recipe) return { ...payload.recipe, id: '', builtIn: false, label: 'Custom Recipe', updatedAt: Date.now(), name }
    // no full recipe in the link: start from the method's default recipe and apply the shared numbers
    const base = BUILTIN_RECIPES.find((r) => r.methodId === l.methodId) ?? BUILTIN_RECIPES[0]
    return { ...base, id: '', builtIn: false, label: 'Custom Recipe', updatedAt: Date.now(), name, dose: l.dose, water: l.water, ratio: l.ratio, temp: l.temp, grind: l.grindSetting || base.grind, notes: '' }
  }, [payload])

  if (!payload || !recipe) {
    return (
      <div className="animate-fade-up">
        <SectionTitle eyebrow="Dibagikan teman" title="Link tidak bisa dibuka" />
        <Note tone="warn">Link ini rusak atau terpotong. Minta temanmu mengirim ulang lewat tombol Bagikan, lalu salin link secara utuh.</Note>
      </div>
    )
  }

  const l = payload.log
  const from = payload.from || 'Teman'
  const method = methodById(l.methodId)
  const stages = stageTargets(recipe, method.calcType)
  const alreadyInLog = logs.some((x) => x.sharedBy === from && x.createdAt === l.createdAt && x.coffeeName === l.coffeeName)

  const saveLog = () => {
    if (!alreadyInLog) setLogs((all) => [{ ...l, id: uid(), sharedBy: from }, ...all])
    setSaved((s) => ({ ...s, log: true }))
  }
  const saveRecipe = () => {
    if (saved.recipeId) return saved.recipeId
    const existing = recipes.find((r) => r.name === `${recipe.name} (dari ${from})` && r.methodId === recipe.methodId)
    if (existing) { setSaved((s) => ({ ...s, recipeId: existing.id })); return existing.id }
    const id = uid()
    addRecipe({ ...recipe, id, name: `${recipe.name} (dari ${from})`, updatedAt: Date.now() })
    setSaved((s) => ({ ...s, recipeId: id }))
    return id
  }
  const brew = () => { const id = saveRecipe(); setSelectedId(id); navigate('timer') }

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Dibagikan teman" title={l.coffeeName || 'Catatan kopi'} />
      <div className="mb-4 flex items-center gap-2 rounded-xl bg-sage-soft/70 px-4 py-3 text-sm">
        <UserRound size={16} className="shrink-0 text-sage-dark" />
        <span><b>{from}</b> membagikan catatan rasa{payload.recipe ? ' dan resep seduhnya' : ''}. Bandingkan dengan seduhanmu sendiri.</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card className="space-y-2 p-4 lg:hidden">
            <Button variant="primary" className="w-full" onClick={brew}><Timer size={15} />Seduh dengan resep ini</Button>
            <Button variant="outline" className="w-full" onClick={saveRecipe} disabled={!!saved.recipeId}><BookmarkPlus size={15} />{saved.recipeId ? 'Resep tersimpan' : 'Simpan resep ke koleksiku'}</Button>
            <Button variant="outline" className="w-full" onClick={saveLog} disabled={saved.log || alreadyInLog}><NotebookPen size={15} />{saved.log || alreadyInLog ? 'Ada di Sensory Log' : 'Simpan catatan ke Sensory Log'}</Button>
            {(saved.log || alreadyInLog) && <button className="w-full text-center text-xs text-sage-dark underline" onClick={() => navigate('log')}>Buka Sensory Log</button>}
          </Card>
          <Card className="p-5">
            <div className="flex items-start gap-3">
              <MethodArt id={l.methodId} className="h-14 w-14 shrink-0" />
              <div className="min-w-0">
                <H2 className="leading-tight">{l.coffeeName || 'Tanpa nama'}</H2>
                <div className="text-sm text-muted">{[l.origin, l.variety, l.process, l.roastLevel].filter(Boolean).join(' · ')}</div>
                {l.roastDate && <div className="text-xs text-muted">Roast date: {l.roastDate}</div>}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {SCORE_KEYS.map(({ key, label }) => (
                <div key={key} className="rounded-lg bg-white/60 px-1 py-1.5 text-center">
                  <div className="text-[10px] text-muted">{label}</div>
                  <div className="tabular font-semibold">{l.scores[key]}</div>
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-1.5 text-sm">
              {([['Flavor', l.flavor], ['Aroma', l.aroma], ['Mouthfeel', l.mouthfeel], ['Kesan', l.impression], ['Next brew', l.nextChange]] as const).filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline">{v}</dd></div>
              ))}
            </dl>
          </Card>

          <Card className="p-5">
            <H2 className="mb-1">Resep seduh</H2>
            <p className="mb-3 text-xs text-muted">{method.name}{l.grinder ? ` · grinder ${l.grinder}` : ''}{l.brewTime ? ` · total waktu ${l.brewTime}` : ''}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([['Kopi', `${l.dose} g`], ['Air', `${l.water} g`], ['Ratio', `1:${l.ratio}`], ['Suhu', `${l.temp}°C`]] as const).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/60 px-3 py-2">
                  <div className="text-[11px] text-muted">{k}</div>
                  <div className="tabular font-display text-xl font-semibold">{v}</div>
                </div>
              ))}
            </div>
            {(l.grindSetting || recipe.grind) && <p className="mt-2 text-sm"><b>Grind:</b> {l.grindSetting || recipe.grind}</p>}
            <ol className="mt-3 space-y-1.5">
              {stages.map((sc) => (
                <li key={sc.stage.id} className="flex items-baseline gap-2 text-sm">
                  <span className="tabular rounded-md bg-espresso px-1.5 py-0.5 text-[11px] font-semibold text-cream">{fmtTime(sc.stage.start, sc.stage.start >= 3600)}</span>
                  <span className="font-medium">{sc.stage.name}</span>
                  {sc.cumulative !== null && <span className="tabular ml-auto shrink-0 text-muted">{sc.cumulative} g</span>}
                </li>
              ))}
            </ol>
            {!payload.recipe && <p className="mt-2 text-[11px] text-muted">Tahapan memakai template standar {method.name}, karena resep lengkap tidak ikut dibagikan.</p>}
            {grinderNote(l.grinder)}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <H2 className="mb-1">Profil rasa</H2>
            <SensoryRadar series={[{ name: `${from}: ${l.coffeeName}`, scores: l.scores }]} height={260} />
          </Card>
          <Card className="hidden space-y-2 p-5 lg:block">
            <Button variant="primary" className="w-full" onClick={brew}><Timer size={15} />Seduh dengan resep ini</Button>
            <Button variant="outline" className="w-full" onClick={saveRecipe} disabled={!!saved.recipeId}><BookmarkPlus size={15} />{saved.recipeId ? 'Resep tersimpan' : 'Simpan resep ke koleksiku'}</Button>
            <Button variant="outline" className="w-full" onClick={saveLog} disabled={saved.log || alreadyInLog}><NotebookPen size={15} />{saved.log || alreadyInLog ? 'Ada di Sensory Log' : 'Simpan catatan ke Sensory Log'}</Button>
            {(saved.log || alreadyInLog) && <button className="w-full text-center text-xs text-sage-dark underline" onClick={() => navigate('log')}>Buka Sensory Log</button>}
          </Card>
        </div>
      </div>
    </div>
  )
}

function grinderNote(grinder: string) {
  return (
    <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-[11px] leading-snug text-muted">
      Setelan grind {grinder ? `untuk ${grinder} ` : ''}belum tentu sama di grinder lain. Kalau grinder kalian beda, mulai dari tingkat kehalusan yang mirip lalu sesuaikan dari rasanya.
    </p>
  )
}
