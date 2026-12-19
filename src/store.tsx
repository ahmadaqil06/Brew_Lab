import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { BUILTIN_RECIPES, DEFAULT_RECIPE_ID } from './data/methods'
import { BUILTIN_PLAYLISTS } from './data/music'
import { uid } from './lib/calc'
import { usePersistent } from './lib/storage'
import type { BrewRecord, Playlist, Recipe, SensoryLog } from './lib/types'

export type Page = 'share' | 'start' | 'calculator' | 'timer' | 'methods' | 'compare' | 'log' | 'flavor' | 'music' | 'history'

export interface TimerState {
  recipeId: string | null
  status: 'idle' | 'running' | 'paused' | 'finished'
  startedAt: number
  pausedAt: number
  pausedTotal: number
  finalSeconds: number
}

const SAMPLE_LOG: SensoryLog = {
  id: 'sample-1', createdAt: Date.UTC(2026, 11, 1, 1, 0), methodId: 'v60', recipeName: 'V60 Baseline',
  coffeeName: '[SAMPLE] Ethiopia Guji', origin: 'Guji, Ethiopia', variety: 'Heirloom (74110/74112)', process: 'Washed',
  roastLevel: 'Light', roastDate: '2026-11-20', grinder: 'Hand grinder', grindSetting: '22 clicks',
  dose: 15, water: 250, ratio: 16.67, temp: 93, brewTime: '2:55',
  scores: { acidity: 4, sweetness: 4, bitterness: 2, body: 2, clarity: 5, aftertaste: 4 },
  aroma: 'Jasmine, lemon zest', flavor: 'Bergamot, peach, honey', mouthfeel: 'Tea-like, silky',
  impression: 'Clean dan manis. Acidity terang tapi tidak tajam.', nextChange: 'Coba 1 klik lebih halus untuk menambah sweetness.', sample: true,
}

const initialTimer: TimerState = { recipeId: null, status: 'idle', startedAt: 0, pausedAt: 0, pausedTotal: 0, finalSeconds: 0 }

function useStoreValue() {
  const [recipes, setRecipes] = usePersistent<Recipe[]>('recipes', () => BUILTIN_RECIPES)
  const [logs, setLogs] = usePersistent<SensoryLog[]>('logs', [SAMPLE_LOG])
  const [history, setHistory] = usePersistent<BrewRecord[]>('history', [])
  const [selectedId, setSelectedId] = usePersistent<string>('selectedRecipe', DEFAULT_RECIPE_ID)
  const [customPlaylists, setCustomPlaylists] = usePersistent<Playlist[]>('playlists', [])
  const [trackOverrides, setTrackOverrides] = usePersistent<Record<string, { spotifyId?: string; youtubeId?: string }>>('trackLinks', {})
  const [activePlaylistId, setActivePlaylistId] = usePersistent<string | null>('activePlaylist', null)
  const [trackIndex, setTrackIndex] = usePersistent<number>('trackIndex', 0)
  const [timer, setTimer] = usePersistent<TimerState>('timer', initialTimer)
  const [muted, setMuted] = usePersistent<boolean>('muted', false)
  /** null = belum memilih di layar sambutan; true = tampilkan tips pemula */
  const [shareName, setShareName] = usePersistent<string>('shareName', '')
  const [beginner, setBeginner] = usePersistent<boolean | null>('beginner', null)
  const [page, setPage] = useState<Page>(() => (location.hash.slice(1).split('/')[0] as Page) || 'calculator')
  const [methodParam, setMethodParam] = useState<string | null>(() => location.hash.split('/')[1] || null)
  const [logDraft, setLogDraft] = useState<Partial<SensoryLog> | null>(null)
  const [musicDockOpen, setMusicDockOpen] = useState(false)
  const [playRequest, setPlayRequest] = useState(0)

  // Ensure built-ins added in newer versions appear
  const allRecipes = useMemo(() => {
    const ids = new Set(recipes.map((r) => r.id))
    return [...recipes, ...BUILTIN_RECIPES.filter((b) => !ids.has(b.id))]
  }, [recipes])

  const navigate = useCallback((p: Page, param: string | null = null) => {
    setPage(p)
    setMethodParam(param)
    location.hash = param ? `${p}/${param}` : p
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const upsertRecipe = useCallback((r: Recipe) => {
    setRecipes((list) => {
      const base = list.some((x) => x.id === r.id) ? list : [...list, ...BUILTIN_RECIPES.filter((b) => b.id === r.id)]
      return base.map((x) => (x.id === r.id ? { ...r, updatedAt: Date.now() } : x))
    })
  }, [setRecipes])

  const addRecipe = useCallback((r: Recipe) => setRecipes((list) => [...list, r]), [setRecipes])
  const deleteRecipe = useCallback((id: string) => setRecipes((list) => list.filter((x) => x.id !== id || x.builtIn)), [setRecipes])
  const resetRecipe = useCallback((id: string) => {
    const orig = BUILTIN_RECIPES.find((b) => b.id === id)
    if (orig) setRecipes((list) => list.map((x) => (x.id === id ? structuredClone(orig) : x)))
  }, [setRecipes])

  const duplicateRecipe = useCallback((r: Recipe, name?: string) => {
    const copy: Recipe = { ...structuredClone(r), id: uid(), name: name ?? `${r.name} (copy)`, label: 'Custom Recipe', builtIn: false, updatedAt: Date.now() }
    setRecipes((list) => [...list, copy])
    return copy
  }, [setRecipes])

  const playlists = useMemo(() => {
    const apply = (p: Playlist): Playlist => ({ ...p, tracks: p.tracks.map((t) => ({ ...t, ...(trackOverrides[`${p.id}:${t.id}`] ?? {}) })) })
    return [...BUILTIN_PLAYLISTS, ...customPlaylists].map(apply)
  }, [customPlaylists, trackOverrides])

  return {
    recipes: allRecipes, upsertRecipe, addRecipe, deleteRecipe, resetRecipe, duplicateRecipe,
    selectedId, setSelectedId,
    logs, setLogs, history, setHistory,
    playlists, customPlaylists, setCustomPlaylists, trackOverrides, setTrackOverrides, activePlaylistId, setActivePlaylistId, trackIndex, setTrackIndex,
    timer, setTimer, muted, setMuted,
    beginner, setBeginner, shareName, setShareName,
    page, methodParam, navigate,
    logDraft, setLogDraft,
    musicDockOpen, setMusicDockOpen,
    playRequest, requestPlay: () => setPlayRequest((n) => n + 1),
  }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue()
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider missing')
  return v
}
