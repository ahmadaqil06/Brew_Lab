/* Original line illustrations for each brewing method (no third-party photos). */
const S = '#3B2A20' // stroke
const COF = '#6B4A36' // brewed coffee
const BED = '#8A5A3C' // coffee grounds
const GLASS = '#EAF0EC'
const ICE = '#DDEBF0'
const WOOD = '#C89B5E'
const ACC = '#7F9479'
const TERRA = '#C0714F'

const common = { stroke: S, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

function Server({ y = 112, w = 56, fill = COF, level = 0.45 }: { y?: number; w?: number; fill?: string; level?: number }) {
  const x = 80 - w / 2
  const h = 36
  return (
    <g>
      <path d={`M${x} ${y} h${w} v${h - 6} q0 6 -6 6 h${-w + 12} q-6 0 -6 -6 z`} fill={GLASS} {...common} />
      <path d={`M${x + 2} ${y + h * (1 - level)} h${w - 4} v${h * level - 6} q0 4 -4 4 h${-w + 12} q-4 0 -4 -4 z`} fill={fill} opacity={0.85} />
      <path d={`M${x + w} ${y + 8} q10 2 8 12 q-2 8 -8 8`} fill="none" {...common} />
    </g>
  )
}

function Drops({ x = 80, y = 100 }: { x?: number; y?: number }) {
  return (
    <g fill={COF}>
      <path d={`M${x} ${y} q3 5 0 7 q-3 -2 0 -7z`} />
      <path d={`M${x} ${y + 9} q2 4 0 5 q-2 -1 0 -5z`} opacity={0.6} />
    </g>
  )
}

function Kettle() {
  return (
    <g opacity={0.9}>
      <path d="M112 22 q-10 -6 -22 4 l-8 8" fill="none" {...common} />
      <path d="M112 16 h22 v18 q0 6 -6 6 h-10 q-6 0 -6 -6 z" fill="#fff" {...common} />
      <path d="M134 20 q8 0 8 8 q0 6 -8 6" fill="none" {...common} />
      <path d="M82 36 q-1 10 -1 18" stroke={ACC} strokeWidth={2} strokeDasharray="2 4" fill="none" />
    </g>
  )
}

function Ice({ x, y }: { x: number; y: number }) {
  return <rect x={x} y={y} width={13} height={11} rx={3} fill={ICE} stroke="#9DB7C2" strokeWidth={1.5} transform={`rotate(${(x * 7) % 20 - 10} ${x + 6} ${y + 5})`} />
}

const arts: Record<string, () => React.ReactElement> = {
  v60: () => (
    <g>
      <Kettle />
      <path d="M48 56 h64 l-26 44 h-12 z" fill="#fff" {...common} />
      <path d="M58 62 q10 18 20 34 M70 60 q6 18 10 36 M100 62 q-10 18 -18 34" stroke={S} strokeWidth={1} opacity={0.35} fill="none" />
      <path d="M58 64 h44 l-16 24 h-12 z" fill={BED} opacity={0.85} />
      <rect x={40} y={100} width={80} height={6} rx={3} fill="#fff" {...common} />
      <Drops x={80} y={108} />
      <Server y={118} />
    </g>
  ),
  kalita: () => (
    <g>
      <Kettle />
      <path d="M50 56 h60 l-12 40 h-36 z" fill="#fff" {...common} />
      <path d="M54 60 l3 4 3 -4 3 4 3 -4 3 4 3 -4 3 4 3 -4 3 4 3 -4 3 4 3 -4 3 4 3 -4 3 4 3 -4" stroke={S} strokeWidth={1.2} fill="none" opacity={0.5} />
      <rect x={58} y={78} width={44} height={14} rx={2} fill={BED} opacity={0.85} />
      <rect x={42} y={96} width={76} height={6} rx={3} fill="#fff" {...common} />
      <g fill={COF}><circle cx={72} cy={108} r={2} /><circle cx={80} cy={110} r={2} /><circle cx={88} cy={108} r={2} /></g>
      <Server y={118} />
    </g>
  ),
  chemex: () => (
    <g>
      <path d="M52 22 h56 l-24 52 l26 56 q2 8 -6 8 h-48 q-8 0 -6 -8 l26 -56 z" fill={GLASS} {...common} />
      <path d="M58 30 h44 l-16 34 h-12 z" fill={BED} opacity={0.85} />
      <path d="M60 116 l14 -30 h12 l14 30 q1 6 -4 6 h-32 q-5 0 -4 -6z" fill={COF} opacity={0.85} />
      <path d="M68 70 h24 l3 10 h-30 z" fill={WOOD} {...common} />
      <path d="M80 80 v8" stroke={S} strokeWidth={2} />
      <circle cx={80} cy={90} r={3} fill={S} />
    </g>
  ),
  origami: () => (
    <g>
      <Kettle />
      <path d="M44 56 h72 l-28 44 h-16 z" fill="#F4E7E1" {...common} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <path key={i} d={`M${48 + i * 8} 56 L${74 + i * 1.5} 100`} stroke={TERRA} strokeWidth={1.4} opacity={0.6} />
      ))}
      <rect x={38} y={100} width={84} height={6} rx={3} fill={WOOD} {...common} />
      <Drops x={80} y={108} />
      <Server y={118} />
    </g>
  ),
  frenchpress: () => (
    <g>
      <rect x={76} y={14} width={8} height={10} rx={3} fill={S} />
      <path d="M80 24 v30" {...common} />
      <rect x={50} y={30} width={56} height={108} rx={6} fill={GLASS} {...common} />
      <rect x={52} y={52} width={52} height={84} rx={4} fill={COF} opacity={0.85} />
      <rect x={52} y={52} width={52} height={8} fill={BED} />
      <path d="M50 56 h56" stroke={S} strokeWidth={3} />
      <path d="M106 50 q16 0 16 20 v30 q0 20 -16 20" fill="none" {...common} strokeWidth={4} />
      <rect x={46} y={136} width={64} height={6} rx={3} fill={S} />
    </g>
  ),
  aeropress: () => (
    <g>
      <rect x={60} y={14} width={40} height={10} rx={3} fill="#fff" {...common} />
      <rect x={64} y={22} width={32} height={34} fill="#F4F1EC" {...common} />
      <rect x={58} y={50} width={44} height={60} rx={4} fill={GLASS} {...common} />
      <rect x={60} y={74} width={40} height={34} fill={COF} opacity={0.85} />
      <path d="M52 110 h56 l-4 8 h-48 z" fill="#fff" {...common} />
      <path d="M60 118 h40 v26 q0 4 -4 4 h-32 q-4 0 -4 -4 z" fill={GLASS} {...common} />
      <path d="M62 132 h36 v10 h-36z" fill={COF} opacity={0.8} />
      <path d="M80 16 v-6 M74 10 l6 -6 6 6" stroke={ACC} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  clever: () => (
    <g>
      <Kettle />
      <path d="M44 52 h72 l-22 50 h-28 z" fill="#F2F4F1" {...common} />
      <path d="M50 58 h60 l-10 22 h-40 z" fill={COF} opacity={0.85} />
      <path d="M50 58 h60" stroke={BED} strokeWidth={5} />
      <rect x={60} y={102} width={40} height={6} rx={2} fill="#fff" {...common} />
      <circle cx={80} cy={105} r={3} fill={ACC} />
      <Server y={118} level={0.25} />
    </g>
  ),
  'switch-immersion': () => (
    <g>
      <path d="M48 40 h64 l-26 44 h-12 z" fill="#fff" {...common} />
      <path d="M53 44 h54 l-20 34 h-14 z" fill={COF} opacity={0.85} />
      <rect x={60} y={84} width={40} height={14} rx={4} fill="#F4F1EC" {...common} />
      <circle cx={80} cy={91} r={4} fill={TERRA} />
      <text x={104} y={95} fontSize={10} fill={TERRA} fontFamily="sans-serif" fontWeight={700}>CLOSED</text>
      <path d="M58 98 h44 l-4 40 h-36 z" fill={GLASS} {...common} />
    </g>
  ),
  'switch-hybrid': () => (
    <g>
      <path d="M48 40 h64 l-26 44 h-12 z" fill="#fff" {...common} />
      <path d="M53 44 h54 l-20 34 h-14 z" fill={COF} opacity={0.7} />
      <rect x={60} y={84} width={40} height={14} rx={4} fill="#F4F1EC" {...common} />
      <circle cx={80} cy={91} r={4} fill={ACC} />
      <path d="M58 98 h44 l-4 40 h-36 z" fill={GLASS} {...common} />
      <path d="M62 120 h36 l-2 16 h-32z" fill={COF} opacity={0.8} />
      <g fontFamily="sans-serif" fontSize={9} fontWeight={700}>
        <text x={8} y={56} fill={ACC}>1 OPEN</text>
        <text x={8} y={70} fill={TERRA}>2 CLOSED</text>
        <text x={8} y={84} fill={ACC}>3 OPEN</text>
      </g>
    </g>
  ),
  'clever-steep-release': () => (
    <g>
      <Kettle />
      <path d="M44 52 h72 l-22 50 h-28 z" fill="#F2F4F1" {...common} />
      <path d="M52 64 h56 l-8 16 h-40 z" fill={COF} opacity={0.85} />
      <rect x={60} y={102} width={40} height={6} rx={2} fill="#fff" {...common} />
      <Drops x={80} y={110} />
      <Server y={122} level={0.4} />
      <g fontFamily="sans-serif" fontSize={9} fontWeight={700}><text x={6} y={70} fill={TERRA}>STEEP</text><text x={6} y={84} fill={ACC}>RELEASE</text></g>
    </g>
  ),
  'aeropress-hybrid': () => (
    <g>
      <Kettle />
      <rect x={58} y={50} width={44} height={60} rx={4} fill={GLASS} {...common} />
      <rect x={60} y={80} width={40} height={28} fill={COF} opacity={0.85} />
      <path d="M52 110 h56 l-4 8 h-48 z" fill="#fff" {...common} />
      <Drops x={80} y={122} />
      <path d="M60 134 h40 v12 h-40z" fill={GLASS} {...common} />
      <g fontFamily="sans-serif" fontSize={9} fontWeight={700}><text x={6} y={70} fill={ACC}>DRIP</text><text x={6} y={84} fill={TERRA}>SEAL</text><text x={6} y={98} fill={S}>PRESS</text></g>
    </g>
  ),
  'japanese-iced': () => (
    <g>
      <Kettle />
      <path d="M48 52 h64 l-26 40 h-12 z" fill="#fff" {...common} />
      <path d="M58 60 h44 l-16 22 h-12 z" fill={BED} opacity={0.85} />
      <rect x={40} y={92} width={80} height={6} rx={3} fill="#fff" {...common} />
      <Drops x={80} y={100} />
      <path d="M50 108 h60 v34 q0 6 -6 6 h-48 q-6 0 -6 -6 z" fill={GLASS} {...common} />
      <path d="M52 128 h56 v14 q0 4 -4 4 h-48 q-4 0 -4 -4z" fill={COF} opacity={0.75} />
      <Ice x={56} y={120} /><Ice x={72} y={124} /><Ice x={88} y={119} /><Ice x={64} y={132} /><Ice x={84} y={133} />
    </g>
  ),
  'cold-brew': () => (
    <g>
      <rect x={46} y={28} width={68} height={12} rx={4} fill={WOOD} {...common} />
      <path d="M48 40 h64 v92 q0 10 -10 10 h-44 q-10 0 -10 -10 z" fill={GLASS} {...common} />
      <path d="M50 64 h60 v68 q0 8 -8 8 h-44 q-8 0 -8 -8 z" fill={COF} opacity={0.85} />
      <g fill={BED}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={56 + i * 7} cy={68 + (i % 3) * 3} r={2.5} />)}</g>
      <circle cx={124} cy={44} r={18} fill="#fff" {...common} />
      <path d="M124 32 v12 l8 5" {...common} fill="none" />
      <text x={110} y={78} fontFamily="sans-serif" fontSize={10} fontWeight={700} fill={ACC}>12–18h</text>
    </g>
  ),
  'cold-drip': () => (
    <g>
      <rect x={34} y={8} width={92} height={4} fill={WOOD} />
      <rect x={34} y={148} width={92} height={4} fill={WOOD} />
      <path d="M38 8 v144 M122 8 v144" stroke={WOOD} strokeWidth={4} />
      <path d="M62 16 h36 v26 q0 8 -8 10 l-10 4 l-10 -4 q-8 -2 -8 -10 z" fill={GLASS} {...common} />
      <path d="M64 22 h32 v18 h-32z" fill={ICE} />
      <path d="M80 56 v6" {...common} />
      <circle cx={80} cy={66} r={2} fill="#9DB7C2" />
      <path d="M66 72 h28 v26 h-28 z" fill={GLASS} {...common} />
      <rect x={68} y={80} width={24} height={16} fill={BED} />
      <path d="M66 98 q14 16 28 0" fill="none" {...common} />
      <path d="M80 110 v14" stroke={COF} strokeWidth={1.4} strokeDasharray="1 3" />
      <path d="M66 126 h28 l2 20 h-32z" fill={GLASS} {...common} />
      <path d="M66 136 h28 l1 10 h-30z" fill={COF} opacity={0.8} />
    </g>
  ),
  'aeropress-iced': () => (
    <g>
      <rect x={60} y={14} width={40} height={10} rx={3} fill="#fff" {...common} />
      <rect x={64} y={22} width={32} height={22} fill="#F4F1EC" {...common} />
      <rect x={58} y={40} width={44} height={48} rx={4} fill={GLASS} {...common} />
      <rect x={60} y={60} width={40} height={26} fill={COF} opacity={0.85} />
      <path d="M52 88 h56 l-4 8 h-48 z" fill="#fff" {...common} />
      <path d="M54 98 h52 l-4 46 q0 4 -4 4 h-36 q-4 0 -4 -4z" fill={GLASS} {...common} />
      <path d="M57 124 h46 l-2 20 q0 2 -2 2 h-38 q-2 0 -2 -2z" fill={COF} opacity={0.7} />
      <Ice x={60} y={112} /><Ice x={76} y={118} /><Ice x={88} y={108} /><Ice x={66} y={130} />
    </g>
  ),
  syphon: () => (
    <g>
      <path d="M64 12 h32 v36 q0 10 -8 14 v8 h-16 v-8 q-8 -4 -8 -14 z" fill={GLASS} {...common} />
      <path d="M66 26 h28 v22 q0 8 -8 10 h-12 q-8 -2 -8 -10z" fill={COF} opacity={0.8} />
      <path d="M80 70 v22" {...common} />
      <circle cx={80} cy={108} r={24} fill={GLASS} {...common} />
      <path d="M58 116 q22 14 44 0" fill="#CFE0E6" opacity={0.8} />
      <path d="M44 92 h72 M48 92 v44 M112 92 v44" stroke={S} strokeWidth={2.4} fill="none" />
      <path d="M72 140 q8 -14 16 0 q-8 8 -16 0z" fill={TERRA} opacity={0.85} />
      <rect x={64} y={142} width={32} height={8} rx={2} fill="#fff" {...common} />
    </g>
  ),
  phin: () => (
    <g>
      <rect x={58} y={30} width={44} height={8} rx={3} fill="#D9D4CC" {...common} />
      <path d="M60 38 h40 v30 h-40z" fill="#E6E1D8" {...common} />
      <rect x={62} y={54} width={36} height={12} fill={BED} />
      <path d="M46 68 h68 v6 h-68z" fill="#D9D4CC" {...common} />
      <Drops x={80} y={78} />
      <path d="M54 90 h52 l-6 52 q0 4 -4 4 h-32 q-4 0 -4 -4 z" fill={GLASS} {...common} />
      <path d="M57 120 h46 l-3 22 q0 2 -2 2 h-36 q-2 0 -2 -2z" fill={COF} opacity={0.85} />
      <path d="M58 134 h44 l-1 8 q0 2 -2 2 h-38 q-2 0 -2 -2z" fill="#F3E6D1" />
    </g>
  ),
  moka: () => (
    <g>
      <path d="M60 22 h40 l6 40 h-52 z" fill="#D9D4CC" {...common} />
      <path d="M100 30 l14 -6 l-2 8" fill="none" {...common} />
      <path d="M58 22 q22 -10 44 0" fill="#C9C3B9" {...common} />
      <rect x={72} y={12} width={16} height={6} rx={3} fill={S} />
      <path d="M60 30 q-16 4 -14 20 q2 10 10 10" fill="none" {...common} strokeWidth={4} />
      <rect x={52} y={62} width={56} height={8} fill="#B9B2A6" {...common} />
      <path d="M54 70 h52 l8 56 h-68 z" fill="#D9D4CC" {...common} />
      <path d="M68 76 v46 M80 76 v46 M92 76 v46" stroke={S} opacity={0.2} strokeWidth={2} />
      <circle cx={102} cy={90} r={3} fill={S} />
      <path d="M50 134 q30 12 60 0" stroke={TERRA} strokeWidth={3} fill="none" />
      <path d="M62 140 q4 -8 8 0 M76 142 q4 -8 8 0 M90 140 q4 -8 8 0" stroke={TERRA} strokeWidth={2} fill="none" />
    </g>
  ),
  turkish: () => (
    <g>
      <path d="M52 56 h48 l-6 66 q0 8 -8 8 h-20 q-8 0 -8 -8 z" fill="#C88A55" {...common} />
      <path d="M50 56 q26 -8 52 0" fill="#C88A55" {...common} />
      <path d="M56 60 h40 q-2 6 -20 6 q-18 0 -20 -6z" fill="#D9B48A" />
      <path d="M100 66 l40 -24" stroke={S} strokeWidth={6} strokeLinecap="round" />
      <path d="M100 66 l40 -24" stroke={WOOD} strokeWidth={3} strokeLinecap="round" />
      <path d="M56 140 q20 8 40 0" stroke={TERRA} strokeWidth={3} fill="none" />
      <path d="M62 30 q4 -8 0 -16 M76 34 q4 -8 0 -16 M90 30 q4 -8 0 -16" stroke={S} opacity={0.3} strokeWidth={2} fill="none" />
    </g>
  ),
}

export function MethodArt({ id, className, bg = true }: { id: string; className?: string; bg?: boolean }) {
  const Art = arts[id] ?? arts.v60
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label={`Ilustrasi ${id}`}>
      {bg && <circle cx={80} cy={84} r={70} fill="#F3E6D1" opacity={0.55} />}
      <Art />
    </svg>
  )
}

export const ART_IDS = Object.keys(arts)
