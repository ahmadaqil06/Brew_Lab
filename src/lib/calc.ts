import type { Recipe, Stage } from './types'

/** Round to n decimals without floating noise */
export const round = (v: number, n = 0) => {
  if (!Number.isFinite(v)) return 0
  const f = 10 ** n
  return Math.round((v + Number.EPSILON) * f) / f
}

const safe = (v: number, fallback = 0) => (Number.isFinite(v) && v > 0 ? v : fallback)

/* ---------------- Dose / Ratio / Water with lock modes ---------------- */
// Total Water = Coffee Dose × Brew Ratio
// Brew Ratio  = Total Water ÷ Coffee Dose

export function changeDose(r: Recipe, dose: number): Recipe {
  if (r.lock === 'water') {
    const ratio = dose > 0 ? r.water / dose : r.ratio
    return { ...r, dose, ratio: round(ratio, 4) }
  }
  return { ...r, dose, water: round(dose * r.ratio) }
}

export function changeRatio(r: Recipe, ratio: number): Recipe {
  if (r.lock === 'water') {
    const dose = ratio > 0 ? r.water / ratio : r.dose
    return { ...r, ratio, dose: round(dose, 1) }
  }
  return { ...r, ratio, water: round(r.dose * ratio) }
}

export function changeWater(r: Recipe, water: number): Recipe {
  if (r.lock === 'water') {
    const dose = r.ratio > 0 ? water / r.ratio : r.dose
    return { ...r, water, dose: round(dose, 1) }
  }
  const ratio = r.dose > 0 ? water / r.dose : r.ratio
  return { ...r, water, ratio: round(ratio, 4) }
}

/* ---------------- Iced (Japanese iced / flash chill) ---------------- */

export function icedSplit(r: Recipe) {
  const icePct = r.icePct ?? 40
  const total = safe(r.water)
  const hot = round(total * (1 - icePct / 100))
  const ice = round(total - hot)
  const retained = round(safe(r.dose) * r.absorption)
  const melt = (r.meltPct ?? 70) / 100
  const brewedLiquid = Math.max(0, hot - retained)
  return {
    total,
    hot,
    ice,
    icePct,
    hotRatio: r.dose > 0 ? hot / r.dose : 0,
    totalRatio: r.dose > 0 ? total / r.dose : 0,
    /** Rumus dasar brief: Final Beverage Weight = Hot Brew Water + Ice Weight */
    finalTheoretical: hot + ice,
    /** Minus air yang tertahan di ampas kopi */
    finalInCup: round(brewedLiquid + ice),
    /** Saat brewing selesai, sebagian es belum cair */
    liquidAtFinish: round(brewedLiquid + ice * melt),
    unmeltedAtFinish: round(ice * (1 - melt)),
    retained,
  }
}

/** Edit hot water directly (keep ice), recomputing total and ice % */
export function changeHotWater(r: Recipe, hot: number): Recipe {
  const { ice } = icedSplit(r)
  const total = hot + ice
  const ratio = r.dose > 0 ? total / r.dose : r.ratio
  return { ...r, water: round(total), ratio: round(ratio, 4), icePct: total > 0 ? round((ice / total) * 100, 2) : r.icePct }
}

export function changeIce(r: Recipe, ice: number): Recipe {
  const { hot } = icedSplit(r)
  const total = hot + ice
  const ratio = r.dose > 0 ? total / r.dose : r.ratio
  return { ...r, water: round(total), ratio: round(ratio, 4), icePct: total > 0 ? round((ice / total) * 100, 2) : r.icePct }
}

/* ---------------- Stage targets (cumulative + incremental) ---------------- */

export interface StageCalc {
  stage: Stage
  cumulative: number | null
  increment: number | null
  pct: number | null
  warning?: string
}

/** Water the stages are computed from: hot water for iced methods, total water otherwise */
export function brewWater(r: Recipe, calcType: string): number {
  if (calcType === 'japaneseIced' || calcType === 'aeroIced') return icedSplit(r).hot
  return safe(r.water)
}

export function stageTargets(r: Recipe, calcType: string): StageCalc[] {
  const W = brewWater(r, calcType)
  let prev = 0
  let prevStart = -1
  const waterStages = r.stages.filter((s) => s.targetPct !== null)
  const lastWaterId = waterStages.length ? waterStages[waterStages.length - 1].id : null
  return r.stages.map((s) => {
    let warning: string | undefined
    if (s.start < prevStart) warning = 'Waktu mulai lebih awal dari tahap sebelumnya'
    prevStart = s.start
    if (s.targetPct === null) return { stage: s, cumulative: null, increment: null, pct: null, warning }
    let cum: number
    if (s.action === 'bloom' && r.bloomMode === 'dose') cum = round(safe(r.dose) * r.bloomRatio)
    else cum = round((W * s.targetPct) / 100)
    if (s.id === lastWaterId && s.targetPct >= 100) cum = round(W)
    if (cum > W) {
      warning = 'Target melebihi total air'
      cum = round(W)
    }
    if (cum < prev) warning = 'Target kumulatif lebih kecil dari tahap sebelumnya'
    const inc = cum - prev
    prev = Math.max(prev, cum)
    return { stage: s, cumulative: cum, increment: inc, pct: W > 0 ? round((cum / W) * 100, 1) : 0, warning }
  })
}

/* ---------------- Cold brew ---------------- */

export function coldBrewCalc(r: Recipe) {
  const water = safe(r.water)
  const yieldConc = Math.max(0, round(water - safe(r.dose) * r.absorption))
  const dil = r.dilution ?? 1
  const isConc = (r.mode ?? 'concentrate') === 'concentrate'
  const dilutionWater = isConc ? round(yieldConc * dil) : 0
  const final = yieldConc + dilutionWater
  const effectiveRatio = r.dose > 0 ? (water + dilutionWater) / r.dose : 0
  return { water, yieldConc, dilutionWater, final, effectiveRatio, isConc, dil }
}

/* ---------------- Cold drip (Kyoto) ---------------- */

export function coldDripCalc(r: Recipe) {
  const water = safe(r.water)
  const prewet = r.stages.find((s) => s.action === 'bloom' || s.name.toLowerCase().includes('pre'))
  const prewetG = prewet && prewet.targetPct ? round((water * prewet.targetPct) / 100) : 0
  const dripWater = water - prewetG
  const dropW = r.dropWeight ?? 0.05
  const gPerMin = ((r.dripRate ?? 10) / 10) * 60 * dropW
  const minutes = gPerMin > 0 ? dripWater / gPerMin : 0
  const yieldG = Math.max(0, round(water - safe(r.dose) * r.absorption))
  return { water, prewetG, dripWater, gPerMin: round(gPerMin, 2), minutes, seconds: round(minutes * 60), yieldG }
}

/** Back-solve drip rate (drops/10 s) from desired dripping hours */
export function dripRateFromHours(r: Recipe, hours: number): number {
  const c = coldDripCalc(r)
  const dropW = r.dropWeight ?? 0.05
  if (hours <= 0) return r.dripRate ?? 10
  const gPerMin = c.dripWater / (hours * 60)
  return round((gPerMin / dropW / 60) * 10, 1)
}

/* ---------------- Generic yield ---------------- */

export function beverageYield(r: Recipe) {
  return Math.max(0, round(safe(r.water) - safe(r.dose) * r.absorption))
}

/* ---------------- Time helpers ---------------- */

export function fmtTime(sec: number, forceHours = false): string {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = s % 60
  const p = (n: number) => String(n).padStart(2, '0')
  if (h > 0 || forceHours) return `${h}:${p(m)}:${p(ss)}`
  return `${p(m)}:${p(ss)}`
}

/** Parses "m:ss", "h:mm:ss", or plain seconds. Returns null when invalid. */
export function parseTime(txt: string): number | null {
  const t = txt.trim()
  if (!t) return null
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(parseFloat(t))
  const parts = t.split(':').map((x) => x.trim())
  if (parts.some((p) => !/^\d+$/.test(p))) return null
  const n = parts.map(Number)
  if (n.length === 2) return n[0] * 60 + n[1]
  if (n.length === 3) return n[0] * 3600 + n[1] * 60 + n[2]
  return null
}

export const fmtRatio = (ratio: number) => `1:${round(ratio, 2)}`

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
