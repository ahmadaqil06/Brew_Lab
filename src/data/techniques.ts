import type { Stage } from '../lib/types'

/** Pouring techniques are independent from the brewing device. */
export interface Technique {
  id: string
  name: string
  desc: string
  agitation: 'Rendah' | 'Sedang' | 'Tinggi'
  /** Stage template (start in seconds, cumulative % of brew water) */
  template: Omit<Stage, 'id'>[]
}

export const TECHNIQUES: Technique[] = [
  {
    id: 'single', name: 'Single Pour', agitation: 'Rendah',
    desc: 'Setelah bloom, seluruh air dituang dalam satu pour panjang dan pelan. Sederhana, level air tinggi, cocok untuk konsistensi harian.',
    template: [
      { name: 'Bloom', start: 0, targetPct: 18, action: 'bloom', note: 'Bloom ±3× dose.' },
      { name: 'Single pour to 100%', start: 45, targetPct: 100, action: 'pour', note: 'Satu pour pelan dan konstan.' },
      { name: 'Drawdown', start: 105, targetPct: null, action: 'drawdown', note: 'Swirl ringan.' },
    ],
  },
  {
    id: 'pulse', name: 'Multi-Pour / Pulse Pour', agitation: 'Sedang',
    desc: 'Air dibagi beberapa tahap. Setiap pulse menambah agitasi dan memberi kontrol flow. Struktur baseline V60 memakai teknik ini.',
    template: [
      { name: 'Bloom', start: 0, targetPct: 18, action: 'bloom', note: 'Bloom ±3× dose.' },
      { name: 'Second pour', start: 45, targetPct: 60, action: 'pour', note: '' },
      { name: 'Final pour', start: 75, targetPct: 100, action: 'pour', note: '' },
      { name: 'Finish pouring & wait', start: 105, targetPct: null, action: 'wait', note: '' },
      { name: 'Target drawdown window', start: 150, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: '46', name: '4:6 Method', agitation: 'Sedang',
    desc: 'Konsep Tetsu Kasuya: 40% air pertama (2 pour) mengatur keseimbangan acidity–sweetness, 60% berikutnya (3 pour) mengatur kekuatan. Interval ±45 detik, grind coarse.',
    template: [
      { name: 'Pour 1 (taste)', start: 0, targetPct: 20, action: 'pour', note: '' },
      { name: 'Pour 2 (taste)', start: 45, targetPct: 40, action: 'pour', note: '' },
      { name: 'Pour 3 (strength)', start: 90, targetPct: 60, action: 'pour', note: '' },
      { name: 'Pour 4 (strength)', start: 135, targetPct: 80, action: 'pour', note: '' },
      { name: 'Pour 5 (strength)', start: 180, targetPct: 100, action: 'pour', note: '' },
      { name: 'Remove dripper', start: 210, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: 'hoffmann', name: 'Hoffmann Method', agitation: 'Tinggi',
    desc: 'Struktur publik James Hoffmann: bloom 2× dose dengan swirl, 60% air dalam 30 detik, 100% sampai 1:45, lalu stir dan swirl untuk bed yang rata.',
    template: [
      { name: 'Bloom + swirl', start: 0, targetPct: 12, action: 'bloom', note: 'Bloom 2× dose.' },
      { name: 'Pour to 60%', start: 45, targetPct: 60, action: 'pour', note: '' },
      { name: 'Pour to 100%', start: 75, targetPct: 100, action: 'pour', note: '' },
      { name: 'Stir + swirl', start: 105, targetPct: null, action: 'swirl', note: '' },
      { name: 'Drawdown', start: 120, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: 'continuous', name: 'Continuous Pour', agitation: 'Sedang',
    desc: 'Setelah bloom, air dituang terus-menerus dengan flow rate konstan (mis. 5–6 g/detik) sampai selesai. Level air stabil, suhu bed lebih terjaga.',
    template: [
      { name: 'Bloom', start: 0, targetPct: 18, action: 'bloom', note: '' },
      { name: 'Continuous pour start', start: 40, targetPct: 60, action: 'pour', note: 'Flow konstan.' },
      { name: 'Continuous pour end', start: 70, targetPct: 100, action: 'pour', note: 'Tanpa berhenti.' },
      { name: 'Drawdown', start: 100, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: 'center', name: 'Center Pour', agitation: 'Rendah',
    desc: 'Air dituang hanya di tengah, dengan ketinggian rendah. Agitasi minimum, dinding bed tidak terganggu, menjaga clarity.',
    template: [
      { name: 'Bloom', start: 0, targetPct: 18, action: 'bloom', note: '' },
      { name: 'Center pour', start: 45, targetPct: 60, action: 'pour', note: 'Tetap di tengah.' },
      { name: 'Center pour', start: 80, targetPct: 100, action: 'pour', note: 'Tetap di tengah.' },
      { name: 'Drawdown', start: 110, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: 'circular', name: 'Circular Pour', agitation: 'Sedang',
    desc: 'Pour spiral dari tengah ke luar dan kembali, menghindari menuang langsung ke kertas. Ekstraksi merata pada seluruh bed.',
    template: [
      { name: 'Bloom', start: 0, targetPct: 18, action: 'bloom', note: '' },
      { name: 'Circular pour', start: 45, targetPct: 60, action: 'pour', note: 'Spiral.' },
      { name: 'Circular pour', start: 75, targetPct: 100, action: 'pour', note: 'Spiral.' },
      { name: 'Drawdown', start: 105, targetPct: null, action: 'drawdown', note: '' },
    ],
  },
  {
    id: 'lowagitation', name: 'Low Agitation Pour', agitation: 'Rendah',
    desc: 'Pour pelan, rendah, tanpa swirl dan stir. Cocok untuk grinder dengan banyak fines atau bean yang mudah over-extracted.',
    template: [
      { name: 'Bloom (tanpa swirl)', start: 0, targetPct: 18, action: 'bloom', note: '' },
      { name: 'Gentle pour', start: 50, targetPct: 55, action: 'pour', note: 'Pelan dan rendah.' },
      { name: 'Gentle pour', start: 85, targetPct: 100, action: 'pour', note: 'Pelan dan rendah.' },
      { name: 'Drawdown', start: 120, targetPct: null, action: 'drawdown', note: 'Tanpa swirl.' },
    ],
  },
]

export const techniqueById = (id?: string) => TECHNIQUES.find((t) => t.id === id)
