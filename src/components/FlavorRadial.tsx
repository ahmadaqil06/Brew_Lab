import { FLAVORS } from '../data/flavors'

/**
 * Original two-ring educational diagram (category → subcategory). Layout, colours and proportions
 * are this app's own and intentionally differ from the official SCA/WCR Flavor Wheel artwork.
 */
function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  const large = a1 - a0 > Math.PI ? 1 : 0
  const [x0, y0] = p(r1, a0)
  const [x1, y1] = p(r1, a1)
  const [x2, y2] = p(r0, a1)
  const [x3, y3] = p(r0, a0)
  return `M${x0} ${y0} A${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${large} 0 ${x3} ${y3} Z`
}

export function FlavorRadial({ selected, onSelect, size = 360 }: { selected: string | null; onSelect: (id: string) => void; size?: number }) {
  const c = size / 2
  const total = FLAVORS.reduce((s, f) => s + f.subs.length + 1, 0)
  let a = -Math.PI / 2
  const gap = 0.012
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full max-w-[420px]" role="img" aria-label="Diagram kategori flavor (original)">
      {FLAVORS.map((f) => {
        const span = ((f.subs.length + 1) / total) * Math.PI * 2
        const a0 = a
        const a1 = a + span
        a = a1
        const mid = (a0 + a1) / 2
        const dim = selected && selected !== f.id
        const lr = c * 0.43
        const lx = c + lr * Math.cos(mid)
        const ly = c + lr * Math.sin(mid)
        let rot = (mid * 180) / Math.PI
        if (rot > 90 && rot < 270) rot += 180
        if (rot < -90) rot += 180
        let sa = a0
        const subSpan = (a1 - a0) / f.subs.length
        return (
          <g key={f.id} onClick={() => onSelect(f.id)} className="cursor-pointer" opacity={dim ? 0.35 : 1} style={{ transition: 'opacity .25s' }}>
            <path d={arc(c, c, c * 0.2, c * 0.64, a0 + gap, a1 - gap)} fill={f.color} stroke="#FBF8F2" strokeWidth={1.5} />
            <text x={lx} y={ly} fill="#fff" fontSize={size * 0.032 * Math.min(1, 9 / f.name.replace(' / ', '/').length)} fontWeight={700} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${rot} ${lx} ${ly})`} style={{ pointerEvents: 'none' }}>
              {f.name.replace(' / ', '/')}
            </text>
            {f.subs.map((s) => {
              const s0 = sa
              const s1 = sa + subSpan
              sa = s1
              const sm = (s0 + s1) / 2
              const r = c * 0.82
              const tx = c + r * Math.cos(sm)
              const ty = c + r * Math.sin(sm)
              let srot = (sm * 180) / Math.PI
              const flip = Math.cos(sm) < 0
              if (flip) srot += 180
              return (
                <g key={s.name}>
                  <path d={arc(c, c, c * 0.66, c * 0.98, s0 + gap / 2, s1 - gap / 2)} fill={f.color} opacity={0.32} stroke="#FBF8F2" strokeWidth={1} />
                  <text x={tx} y={ty} fill="#3B2A20" fontSize={size * 0.022} fontWeight={600} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${srot} ${tx} ${ty})`} style={{ pointerEvents: 'none' }}>
                    {s.name.length > 16 ? s.name.slice(0, 15) + '…' : s.name}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
      <circle cx={c} cy={c} r={c * 0.18} fill="#FBF8F2" stroke="#E7DCCB" />
      <text x={c} y={c - 4} textAnchor="middle" fontSize={size * 0.03} fontWeight={700} fill="#3B2A20">Mulai</text>
      <text x={c} y={c + size * 0.032} textAnchor="middle" fontSize={size * 0.024} fill="#7A6A5D">dari tengah</text>
    </svg>
  )
}
