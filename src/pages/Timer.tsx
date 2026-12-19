import { Tip } from '../components/Beginner'
import { Bell, Check, Droplets, Flag, Music2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { methodById } from '../data/methods'
import { fmtRatio, fmtTime, icedSplit, stageTargets, uid } from '../lib/calc'
import { chime, finishChime, tick, unlockAudio } from '../lib/sound'
import { Button, Card, H2, LabelBadge, SectionTitle, Select, cx } from '../components/ui'
import { MethodArt } from '../components/MethodArt'
import { useStore } from '../store'
import { recipeOptions } from './Calculator'

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setNow(Date.now()), 200)
    const vis = () => setNow(Date.now())
    document.addEventListener('visibilitychange', vis)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [active])
  return now
}

const ACTION_VERB: Record<string, string> = {
  bloom: 'Bloom', pour: 'Pour', wait: 'Wait', stir: 'Stir', swirl: 'Swirl', steep: 'Steep', valveOpen: 'Open valve', valveClose: 'Close valve',
  plunge: 'Plunge', drawdown: 'Drawdown', filter: 'Filter', heat: 'Heat', drip: 'Drip', serve: 'Finish',
}

export function TimerPage() {
  const { recipes, selectedId, setSelectedId, timer, setTimer, muted, setMuted, setHistory, setLogDraft, navigate, activePlaylistId, playlists, setMusicDockOpen, requestPlay } = useStore()
  const recipeId = timer.status === 'idle' ? selectedId : timer.recipeId ?? selectedId
  const recipe = recipes.find((r) => r.id === recipeId) ?? recipes[0]
  const method = methodById(recipe.methodId)
  const ct = method.calcType
  const stages = useMemo(() => stageTargets(recipe, ct), [recipe, ct])
  const now = useNow(timer.status === 'running')
  const [toast, setToast] = useState<string | null>(null)
  const [notifPerm, setNotifPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied')

  const elapsed =
    timer.status === 'running' ? (now - timer.startedAt - timer.pausedTotal) / 1000
    : timer.status === 'paused' ? (timer.pausedAt - timer.startedAt - timer.pausedTotal) / 1000
    : timer.status === 'finished' ? timer.finalSeconds
    : 0

  let idx = -1
  stages.forEach((s, i) => { if (s.stage.start <= elapsed) idx = i })
  if (timer.status === 'idle') idx = -1
  const current = idx >= 0 ? stages[idx] : null
  const next = stages[idx + 1] ?? null
  const toNext = next ? next.stage.start - elapsed : 0
  const longBrew = recipe.targetMax >= 3600
  const totalSpan = Math.max(recipe.targetMax, stages[stages.length - 1]?.stage.start ?? 0) || 1
  const lastWater = [...stages.slice(0, idx + 1)].reverse().find((s) => s.cumulative !== null)

  // Stage change → chime + toast + notification
  const lastIdx = useRef(idx)
  const lastTick = useRef(-1)
  useEffect(() => {
    if (timer.status !== 'running') { lastIdx.current = idx; return }
    if (idx > lastIdx.current && idx >= 0) {
      const s = stages[idx]
      const msg = `${s.stage.name}${s.cumulative !== null ? ` → ${s.cumulative} g` : ''}`
      setToast(msg)
      setTimeout(() => setToast(null), 3500)
      if (!muted) chime()
      if ('vibrate' in navigator) navigator.vibrate?.(120)
      if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('V60 Brew Lab', { body: msg })
    }
    lastIdx.current = idx
  }, [idx, timer.status, stages, muted])
  useEffect(() => {
    if (timer.status !== 'running' || !next || muted) return
    const sec = Math.ceil(toNext)
    if (sec <= 3 && sec >= 1 && sec !== lastTick.current) {
      lastTick.current = sec
      tick()
    }
    if (sec > 3) lastTick.current = -1
  }, [toNext, next, timer.status, muted])

  const start = (withMusic = false) => {
    unlockAudio()
    const t = Date.now()
    setTimer({ recipeId: recipe.id, status: 'running', startedAt: t, pausedAt: 0, pausedTotal: 0, finalSeconds: 0 })
    lastIdx.current = -1
    if (withMusic) {
      setMusicDockOpen(true)
      requestPlay()
    }
  }
  const pause = () => setTimer({ ...timer, status: 'paused', pausedAt: Date.now() })
  const resume = () => { unlockAudio(); setTimer({ ...timer, status: 'running', pausedTotal: timer.pausedTotal + (Date.now() - timer.pausedAt) }) }
  const reset = () => setTimer({ recipeId: null, status: 'idle', startedAt: 0, pausedAt: 0, pausedTotal: 0, finalSeconds: 0 })
  const finish = () => {
    const total = Math.round(elapsed)
    if (!muted) finishChime()
    const rec = { id: uid(), startedAt: timer.startedAt, finishedAt: Date.now(), totalSeconds: total, recipe: structuredClone(recipe) }
    setHistory((h) => [rec, ...h])
    setTimer({ ...timer, status: 'finished', finalSeconds: total })
  }
  const logThis = () => {
    const brewWater = ct === 'japaneseIced' || ct === 'aeroIced' ? icedSplit(recipe).hot : recipe.water
    setLogDraft({ methodId: recipe.methodId, recipeName: recipe.name, dose: recipe.dose, water: brewWater, ratio: Math.round(recipe.ratio * 100) / 100, temp: recipe.temp, grindSetting: recipe.grind, brewTime: fmtTime(timer.finalSeconds, longBrew) })
    navigate('log')
  }

  const activePlaylist = playlists.find((p) => p.id === activePlaylistId)
  const inWindow = elapsed >= recipe.targetMin && elapsed <= recipe.targetMax

  return (
    <div className="animate-fade-up">
      <SectionTitle eyebrow="Ikuti tahap demi tahap" title="Brew Timer">
        <div className="flex gap-2">
          {typeof Notification !== 'undefined' && notifPerm !== 'granted' && longBrew && (
            <Button variant="outline" onClick={() => Notification.requestPermission().then(setNotifPerm)}><Bell size={15} />Notifikasi</Button>
          )}
          <Button variant="outline" onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}{muted ? 'Muted' : 'Sound on'}</Button>
        </div>
      </SectionTitle>
      <Tip title="Cara pakai timer">
        <p>Letakkan dripper di atas timbangan, set timbangan ke 0, lalu tekan <b>Start brew</b> tepat saat mulai menuang.</p>
        <p>Angka besar <b>Target kumulatif</b> adalah angka yang harus terlihat di timbangan, bukan jumlah tambahan. Timer berbunyi sebelum tahap berikutnya.</p>
      </Tip>

      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <Select className="flex-1" label="Resep (timer membaca tahap dari resep ini)" value={recipe.id} onChange={(v) => { if (timer.status === 'idle' || timer.status === 'finished') { reset(); setSelectedId(v) } }} options={recipeOptions(recipes)} />
        <div className="flex items-center gap-2 text-xs text-muted">
          <LabelBadge label={recipe.label} />
          <span className="tabular">{recipe.dose} g · {fmtRatio(recipe.ratio)} · {recipe.water} g · {recipe.temp}°C</span>
        </div>
      </Card>
      {timer.status !== 'idle' && timer.status !== 'finished' && <p className="-mt-3 mb-4 text-xs text-muted">Reset timer untuk mengganti resep.</p>}

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Card className="relative overflow-hidden p-6 md:p-8">
          {toast && (
            <div className="absolute inset-x-4 top-4 z-10 animate-fade-up rounded-xl bg-sage-dark px-4 py-3 text-sm font-semibold text-white shadow-lift">
              Tahap berikutnya: {toast}
            </div>
          )}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{method.name}</div>
              <div className="font-display text-lg font-semibold">{recipe.name}</div>
            </div>
            <MethodArt id={method.id} className="h-16 w-16" />
          </div>

          <div className={cx('tabular my-4 text-center font-display font-semibold leading-none tracking-tight', longBrew ? 'text-6xl md:text-7xl' : 'text-7xl md:text-8xl', timer.status === 'paused' && 'animate-pulse-soft')}>
            {fmtTime(elapsed, longBrew)}
          </div>

          {/* progress */}
          <div className="relative h-3 rounded-full bg-line/60">
            <div className="absolute inset-y-0 rounded-full bg-sage/25" style={{ left: `${(recipe.targetMin / totalSpan) * 100}%`, width: `${((recipe.targetMax - recipe.targetMin) / totalSpan) * 100}%` }} title="Target window" />
            <div className="absolute inset-y-0 left-0 rounded-full bg-espresso transition-[width] duration-200" style={{ width: `${Math.min(100, (elapsed / totalSpan) * 100)}%` }} />
            {stages.map((s) => <div key={s.stage.id} className="absolute -top-1 h-5 w-0.5 rounded bg-caramel" style={{ left: `${(s.stage.start / totalSpan) * 100}%` }} />)}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-muted">
            <span>0:00</span>
            <span>Target {fmtTime(recipe.targetMin, longBrew)}–{fmtTime(recipe.targetMax, longBrew)}</span>
          </div>

          {/* current stage */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-espresso p-4 text-cream">
              <div className="text-[11px] uppercase tracking-wider text-cream/60">Tahap sekarang</div>
              <div className="mt-1 font-display text-xl font-semibold">{current ? current.stage.name : timer.status === 'idle' ? 'Siap' : '—'}</div>
              <div className="mt-1 text-xs text-cream/75">{current?.stage.note || (timer.status === 'idle' ? 'Tekan Start saat air pertama dituang.' : '')}</div>
            </div>
            <div className="rounded-2xl bg-sage-soft p-4">
              <div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-sage-dark"><Droplets size={12} />Target kumulatif</div>
              <div className="tabular mt-1 font-display text-4xl font-semibold text-espresso">{lastWater ? lastWater.cumulative : 0}<span className="ml-1 font-sans text-base text-muted">g</span></div>
              {current && current.increment !== null && <div className="text-xs text-sage-dark">+{current.increment} g di tahap ini</div>}
            </div>
          </div>

          {next && timer.status !== 'finished' && (
            <div className={cx('mt-3 flex items-center justify-between rounded-2xl border px-4 py-3 transition', toNext <= 5 && timer.status === 'running' ? 'border-terracotta bg-terracotta/10' : 'border-line bg-white/50')}>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted">Berikutnya · {ACTION_VERB[next.stage.action]}</div>
                <div className="font-semibold">{next.stage.name}{next.cumulative !== null && <span className="tabular text-sage-dark"> → {next.cumulative} g</span>}</div>
              </div>
              <div className="tabular font-display text-3xl font-semibold">{timer.status === 'idle' ? fmtTime(next.stage.start, longBrew) : fmtTime(toNext, longBrew)}</div>
            </div>
          )}

          {/* controls */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {timer.status === 'idle' && (
              <>
                <Button variant="primary" className="px-6 py-3 text-base" onClick={() => start(false)}><Play size={18} />Start brew</Button>
                {activePlaylist && <Button variant="soft" className="px-5 py-3 text-base" onClick={() => start(true)}><Music2 size={18} />Start Brewing with Music</Button>}
              </>
            )}
            {timer.status === 'running' && (
              <>
                <Button variant="outline" className="px-5 py-3" onClick={pause}><Pause size={18} />Pause</Button>
                <Button variant="primary" className="px-5 py-3" onClick={finish}><Flag size={18} />Finish brew</Button>
              </>
            )}
            {timer.status === 'paused' && (
              <>
                <Button variant="primary" className="px-5 py-3" onClick={resume}><Play size={18} />Resume</Button>
                <Button variant="outline" className="px-5 py-3" onClick={finish}><Flag size={18} />Finish brew</Button>
              </>
            )}
            {timer.status !== 'idle' && <Button variant="ghost" className="px-4 py-3" onClick={reset}><RotateCcw size={16} />Reset</Button>}
          </div>
          {timer.status === 'idle' && !activePlaylist && (
            <p className="mt-3 text-center text-xs text-muted">Pilih playlist di <button className="underline" onClick={() => navigate('music')}>Music Session</button> untuk opsi “Start Brewing with Music”.</p>
          )}

          {timer.status === 'finished' && (
            <div className="mt-6 animate-fade-up rounded-2xl bg-caramel-soft p-5 text-center">
              <div className="text-sm text-roast">Brew selesai · tersimpan di Brew History</div>
              <div className="tabular font-display text-3xl font-semibold">{fmtTime(timer.finalSeconds, longBrew)}</div>
              <div className={cx('mt-1 text-sm font-medium', inWindow ? 'text-sage-dark' : 'text-terracotta')}>
                {inWindow ? 'Dalam target window' : elapsed < recipe.targetMin ? 'Lebih cepat dari target: pertimbangkan grind lebih halus' : 'Lebih lama dari target: pertimbangkan grind lebih kasar / agitasi lebih rendah'}
              </div>
              <Button variant="primary" className="mt-4" onClick={logThis}><Check size={16} />Catat Sensory Log</Button>
            </div>
          )}
        </Card>

        {/* stage list */}
        <Card className="p-5">
          <H2 className="mb-3">Tahapan</H2>
          <ol className="space-y-2">
            {stages.map((s, i) => {
              const done = i < idx || timer.status === 'finished'
              const active = i === idx && timer.status !== 'finished'
              return (
                <li key={s.stage.id} className={cx('flex gap-3 rounded-xl border px-3 py-2.5 transition', active ? 'border-sage bg-sage-soft' : done ? 'border-transparent opacity-55' : 'border-line/70 bg-white/40')}>
                  <div className={cx('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold', active ? 'bg-sage-dark text-white' : done ? 'bg-espresso text-cream' : 'bg-line text-muted')}>{done ? <Check size={12} /> : i + 1}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{s.stage.name}</span>
                      <span className="tabular shrink-0 text-xs text-muted">{fmtTime(s.stage.start, longBrew)}</span>
                    </div>
                    <div className="text-xs text-muted">
                      {ACTION_VERB[s.stage.action]}
                      {s.stage.valve && ` · valve ${s.stage.valve}`}
                      {s.cumulative !== null && <> · <b className="tabular text-espresso">{s.cumulative} g</b> (+{s.increment} g)</>}
                    </div>
                    {s.stage.note && <div className="mt-0.5 text-xs text-charcoal/80">{s.stage.note}</div>}
                  </div>
                </li>
              )
            })}
            <li className="flex gap-3 rounded-xl border border-dashed border-sage/60 px-3 py-2.5 text-sm">
              <Flag size={16} className="mt-0.5 text-sage-dark" />
              <span>Target selesai <b className="tabular">{fmtTime(recipe.targetMin, longBrew)}–{fmtTime(recipe.targetMax, longBrew)}</b></span>
            </li>
          </ol>
          {longBrew && <p className="mt-3 text-xs text-muted">Timer berbasis jam: aman ditinggal, waktu dihitung dari jam perangkat dan tetap berjalan setelah halaman di-refresh.</p>}
        </Card>
      </div>
    </div>
  )
}
