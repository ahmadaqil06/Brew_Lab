import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { useEffect, useState } from 'react'
import type { SensoryScores } from '../lib/types'

function useNarrow(max = 640) {
  const q = `(max-width: ${max}px)`
  const [n, setN] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setN(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [q])
  return n
}

export const SCORE_KEYS: { key: keyof SensoryScores; label: string }[] = [
  { key: 'acidity', label: 'Acidity' },
  { key: 'sweetness', label: 'Sweetness' },
  { key: 'bitterness', label: 'Bitterness' },
  { key: 'body', label: 'Body' },
  { key: 'clarity', label: 'Clarity' },
  { key: 'aftertaste', label: 'Aftertaste' },
]

export const SERIES_COLORS = ['#56704F', '#C0714F', '#C89B5E', '#8A5A3C']

export function SensoryRadar({ series, height = 280 }: { series: { name: string; scores: SensoryScores }[]; height?: number }) {
  const narrow = useNarrow()
  const data = SCORE_KEYS.map(({ key, label }) => {
    const row: Record<string, string | number> = { attr: label }
    series.forEach((s, i) => (row[`s${i}`] = s.scores[key]))
    return row
  })
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius={narrow ? '58%' : '72%'}>
          <PolarGrid stroke="#E7DCCB" />
          <PolarAngleAxis dataKey="attr" tick={{ fill: '#3B2A20', fontSize: narrow ? 10.5 : 12, fontWeight: 600 }} />
          <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={{ fill: '#7A6A5D', fontSize: 10 }} axisLine={false} />
          {series.map((s, i) => (
            <Radar key={i} name={s.name} dataKey={`s${i}`} stroke={SERIES_COLORS[i % 4]} fill={SERIES_COLORS[i % 4]} fillOpacity={series.length > 1 ? 0.12 : 0.28} strokeWidth={2} isAnimationActive />
          ))}
          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E7DCCB', background: '#FBF8F2', fontSize: 12 }} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
