export type Category = 'percolation' | 'immersion' | 'hybrid' | 'iced' | 'other'

/** Each calculator type has its own formula set. V60 math is NOT reused for every method. */
export type CalcType =
  | 'percolation' // pour over: dose, ratio, water, bloom, pouring stages, drawdown
  | 'immersion' // dose, ratio, water, steep time, plunge time, agitation, filter
  | 'hybrid' // immersion + percolation stages, valve open/close
  | 'japaneseIced' // dose, hot water, ice, total ratio, final beverage weight
  | 'aeroIced' // dose, hot water, ice, plunge time, final beverage weight
  | 'coldBrew' // dose, water, ratio, steeping hours, dilution
  | 'coldDrip' // dose, water, drip rate, dripping time, yield
  | 'simple' // moka / phin / syphon / turkish: dose, water, temp, timer only

export type StageAction =
  | 'bloom'
  | 'pour'
  | 'wait'
  | 'stir'
  | 'swirl'
  | 'steep'
  | 'valveOpen'
  | 'valveClose'
  | 'plunge'
  | 'drawdown'
  | 'filter'
  | 'heat'
  | 'drip'
  | 'serve'

export interface Stage {
  id: string
  name: string
  /** Start time in seconds from t=0 */
  start: number
  /** Cumulative water target as % of brew (hot) water. null = no water in this stage */
  targetPct: number | null
  action: StageAction
  note: string
  /** For hybrid brewers: valve state during this stage */
  valve?: 'open' | 'closed'
  /** For hybrid brewers: which extraction phase this stage belongs to */
  phase?: 'immersion' | 'percolation'
}

export type RecipeLabel = 'Baseline' | 'Reference Recipe' | 'Custom Recipe'

export interface Recipe {
  id: string
  methodId: string
  name: string
  label: RecipeLabel
  builtIn: boolean
  /** Pouring technique id (percolation only). Device and technique are separate choices. */
  technique?: string
  dose: number
  ratio: number
  /** Total water. For iced methods: hot water + ice */
  water: number
  lock: 'dose' | 'water'
  temp: number
  grind: string
  bloomMode: 'dose' | 'pct'
  /** Bloom water as multiple of dose (used when bloomMode = dose) */
  bloomRatio: number
  stages: Stage[]
  /** Target total brew time window (seconds) */
  targetMin: number
  targetMax: number
  /** Water retained by the coffee bed, g water per g coffee (estimate) */
  absorption: number
  // Iced
  icePct?: number
  meltPct?: number
  // Cold brew
  mode?: 'concentrate' | 'rtd'
  dilution?: number
  filterMinutes?: number
  // Cold drip
  dripRate?: number // drops per 10 seconds
  dropWeight?: number // g per drop
  // Immersion
  steepTime?: number
  plungeTime?: number
  agitation?: string
  filterType?: string
  notes: string
  updatedAt: number
}

export interface Method {
  id: string
  name: string
  category: Category
  calcType: CalcType
  tagline: string
  principle: string
  equipment: string[]
  variables: string[]
  sensory: {
    body: number
    acidity: number
    clarity: number
    text: string
  }
  brewTime: string
  yieldText: string
  troubleshooting: { symptom: string; tryThis: string }[]
  /** true if pouring techniques apply (percolation devices) */
  usesTechniques?: boolean
  tips?: string[]
}

export interface SensoryScores {
  acidity: number
  sweetness: number
  bitterness: number
  body: number
  clarity: number
  aftertaste: number
}

export interface SensoryLog {
  id: string
  createdAt: number
  methodId: string
  recipeName: string
  coffeeName: string
  origin: string
  variety: string
  process: string
  roastLevel: string
  roastDate: string
  grinder: string
  grindSetting: string
  dose: number
  water: number
  ratio: number
  temp: number
  brewTime: string
  scores: SensoryScores
  aroma: string
  flavor: string
  mouthfeel: string
  impression: string
  nextChange: string
  sample?: boolean
  photo?: number // version stamp of the bag photo in IndexedDB
  /** name of the friend who shared this log via link */
  sharedBy?: string
}

export interface BrewRecord {
  id: string
  startedAt: number
  finishedAt: number
  totalSeconds: number
  recipe: Recipe
  logId?: string
}

export interface Track {
  id: string
  title: string
  artist: string
  spotifyId?: string
  youtubeId?: string
  note?: string
}

export interface Playlist {
  id: string
  name: string
  mood: string
  description: string
  source?: string
  tracks: Track[]
  custom?: boolean
}
