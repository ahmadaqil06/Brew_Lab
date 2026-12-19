import { BookOpen, Calculator, Sprout, Coffee, GitCompare, History, MoreHorizontal, Music2, NotebookPen, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MusicDock } from './components/MusicDock'
import { cx } from './components/ui'
import { fmtTime } from './lib/calc'
import { CalculatorPage } from './pages/Calculator'
import { ComparePage } from './pages/Compare'
import { FlavorGuidePage } from './pages/FlavorGuide'
import { HistoryPage } from './pages/History'
import { MethodsPage } from './pages/Methods'
import { MusicPage } from './pages/Music'
import { SensoryLogPage } from './pages/SensoryLog'
import { TimerPage } from './pages/Timer'
import { StartPage } from './pages/Start'
import { SharedPage } from './pages/Shared'
import { WelcomeSheet } from './components/Beginner'
import { useStore, type Page } from './store'

const NAV: { id: Page; label: string; icon: typeof Calculator; mobile?: boolean }[] = [
  { id: 'start', label: 'Mulai dari Nol', icon: Sprout },
  { id: 'calculator', label: 'Brew Calculator', icon: Calculator, mobile: true },
  { id: 'timer', label: 'Brew Timer', icon: Timer, mobile: true },
  { id: 'methods', label: 'Brewing Methods', icon: Coffee, mobile: true },
  { id: 'log', label: 'Sensory Log', icon: NotebookPen, mobile: true },
  { id: 'flavor', label: 'Flavor Guide', icon: BookOpen },
  { id: 'music', label: 'Music Session', icon: Music2 },
  { id: 'history', label: 'Brew History', icon: History },
  { id: 'compare', label: 'Compare Methods', icon: GitCompare },
]

function RunningPill() {
  const { timer, page, navigate } = useStore()
  const [, force] = useState(0)
  useEffect(() => {
    if (timer.status !== 'running') return
    const t = setInterval(() => force((n) => n + 1), 500)
    return () => clearInterval(t)
  }, [timer.status])
  if (page === 'timer' || (timer.status !== 'running' && timer.status !== 'paused')) return null
  const el = timer.status === 'running' ? (Date.now() - timer.startedAt - timer.pausedTotal) / 1000 : (timer.pausedAt - timer.startedAt - timer.pausedTotal) / 1000
  return (
    <button onClick={() => navigate('timer')} className="tabular fixed right-3 top-3 z-40 flex items-center gap-2 rounded-full bg-espresso px-4 py-2 text-sm font-semibold text-cream shadow-lift md:right-6 md:top-5">
      <span className={cx('h-2 w-2 rounded-full bg-sage', timer.status === 'running' && 'animate-pulse-soft')} />
      {fmtTime(el, el >= 3600)}
    </button>
  )
}

export default function App() {
  const { page, navigate, beginner, setBeginner } = useStore()
  const [more, setMore] = useState(false)

  useEffect(() => {
    const h = () => {
      const [p, param] = location.hash.slice(1).split('/')
      if (p) navigate(p as Page, param || null)
    }
    window.addEventListener('hashchange', h)
    // Android app: shared links (https://…/#share/…) open the app; route to the hash part
    let remove: (() => void) | undefined
    if ((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()) {
      import('@capacitor/app').then(({ App: CapApp }) =>
        CapApp.addListener('appUrlOpen', async (e) => {
          const hash = e.url.split('#')[1]
          if (hash) { location.hash = hash; return }
          const { shortIdIn, resolveShortId } = await import('./lib/share')
          const id = shortIdIn(e.url)
          const code = id && (await resolveShortId(id, e.url))
          location.hash = code ? `share/${code}` : 'share/notfound'
        }).then((l) => { remove = () => l.remove() }),
      ).catch(() => {})
    }
    return () => { window.removeEventListener('hashchange', h); remove?.() }
  }, [navigate])

  const active = page === 'compare' ? 'compare' : page

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line/70 bg-paper/70 px-4 py-6 backdrop-blur md:flex">
        <button onClick={() => navigate('calculator')} className="mb-8 px-2 text-left">
          <div className="font-display text-2xl font-semibold tracking-tight">V60 Brew Lab</div>
          <div className="mt-1 text-xs leading-snug text-muted">Understand Your Coffee.<br />Control Your Brew.</div>
        </button>
        <nav className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => navigate(n.id)}
              className={cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', active === n.id ? 'bg-espresso text-cream shadow-soft' : 'text-charcoal hover:bg-espresso/5')}
            >
              <n.icon size={17} strokeWidth={2} />
              {n.label}
            </button>
          ))}
        </nav>
        <label className="mt-auto mb-3 flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-charcoal hover:bg-espresso/5">
          <input type="checkbox" checked={!!beginner} onChange={(e) => setBeginner(e.target.checked)} />
          Tips pemula
        </label>
        <div className="px-2 text-[11px] leading-relaxed text-muted">
          Semua data tersimpan lokal di browser ini. Resep adalah titik awal eksperimen, bukan standar universal.
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line/60 bg-cream/85 px-4 py-3 backdrop-blur md:hidden">
        <div>
          <div className="font-display text-lg font-semibold leading-none">V60 Brew Lab</div>
          <div className="text-[10px] text-muted">Understand Your Coffee. Control Your Brew.</div>
        </div>
        <button onClick={() => navigate('start')} className={cx('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold', page === 'start' ? 'bg-espresso text-cream' : 'bg-sage-soft text-sage-dark')}>
          <Sprout size={14} />Panduan
        </button>
      </header>

      <RunningPill />

      <main className="px-4 pb-40 pt-6 md:pb-16 md:pl-72 md:pr-10 md:pt-10">
        <div className="mx-auto max-w-6xl">
        {page === 'share' && <SharedPage key={location.hash} />}
        {page === 'start' && <StartPage />}
        {page === 'calculator' && <CalculatorPage />}
        {page === 'timer' && <TimerPage />}
        {page === 'methods' && <MethodsPage />}
        {page === 'compare' && <ComparePage />}
        {page === 'log' && <SensoryLogPage />}
        {page === 'flavor' && <FlavorGuidePage />}
        {page === 'music' && <MusicPage />}
        {page === 'history' && <HistoryPage />}
        </div>
      </main>

      <MusicDock />
      {page !== 'share' && <WelcomeSheet />}

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {NAV.filter((n) => n.mobile).map((n) => (
            <button key={n.id} onClick={() => { setMore(false); navigate(n.id) }} className={cx('flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold', active === n.id ? 'text-espresso' : 'text-muted')}>
              <n.icon size={20} strokeWidth={active === n.id ? 2.4 : 1.8} />
              {n.label.replace('Brew ', '').replace('Brewing ', '').replace('Sensory ', '')}
            </button>
          ))}
          <button onClick={() => setMore(!more)} className={cx('flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold', NAV.some((n) => !n.mobile && n.id === active) ? 'text-espresso' : 'text-muted')}>
            <MoreHorizontal size={20} />Lainnya
          </button>
        </div>
        {more && (
          <div className="absolute bottom-full right-2 mb-2 w-56 animate-fade-up rounded-2xl border border-line bg-paper p-2 shadow-lift">
            {NAV.filter((n) => !n.mobile).map((n) => (
              <button key={n.id} onClick={() => { setMore(false); navigate(n.id) }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-espresso/5">
                <n.icon size={17} />{n.label}
              </button>
            ))}
          </div>
        )}
      </nav>
    </div>
  )
}
