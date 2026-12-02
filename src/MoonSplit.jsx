import { useEffect } from 'react'

// Easter egg: a moon is struck by lightning, splits in two, and bursts into purple.
// Pure SVG + CSS keyframes (see "Moon split" in index.css). Lasts about 3.4s.
const BOLT = [[84, -60], [96, 20], [90, 60], [106, 90], [98, 112], [112, 140], [118, 250]]
const pts = (arr) => arr.map((p) => p.join(',')).join(' ')
// the two halves overlap by about a pixel so no seam shows before the strike
const shift = (dx) => BOLT.map(([x, y]) => [x + dx, y])
const LEFT = pts([...shift(0.7), [-200, 250], [-200, -60]])
const RIGHT = pts([...shift(-0.7), [400, 250], [400, -60]])
const BOLT_PTS = pts(BOLT)
const HIT = [102, 100]
const COLS = ['#523894', '#8b6bd6', '#c9b8ff', '#ffffff', '#7a5bd6']

// deterministic pseudo random so the burst looks the same every time
const rand = (i, n) => {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const PARTS = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2 + (rand(i, 1) - 0.5) * 0.35
  const d = 38 + rand(i, 2) * 78
  return {
    dx: Math.cos(a) * d,
    dy: Math.sin(a) * d,
    s: 2.2 + rand(i, 3) * 3.4,
    delay: 0.74 + rand(i, 4) * 0.08,
    dur: 0.8 + rand(i, 5) * 0.7,
    col: COLS[i % COLS.length],
  }
})

function Moon() {
  return (
    <g>
      <circle cx="100" cy="100" r="30" fill="#efe9ff" />
      <circle cx="88" cy="90" r="6" fill="#d9ceff" />
      <circle cx="112" cy="108" r="8" fill="#d9ceff" />
      <circle cx="96" cy="115" r="3.4" fill="#d9ceff" />
      <circle cx="116" cy="88" r="3" fill="#d9ceff" />
      <circle cx="100" cy="100" r="29.2" fill="none" stroke="#b9a4ff" strokeWidth="1.6" />
    </g>
  )
}

export default function MoonSplit({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="ms" aria-hidden="true">
      <div className="ms-dim" />
      <div className="ms-flash" />
      <svg className="ms-svg" viewBox="0 0 200 200">
        <defs>
          <clipPath id="ms-left"><polygon points={LEFT} /></clipPath>
          <clipPath id="ms-right"><polygon points={RIGHT} /></clipPath>
          <filter id="ms-blur" x="-60%" y="-10%" width="220%" height="120%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <radialGradient id="ms-halo">
            <stop offset="0%" stopColor="#8b6bd6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#523894" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle className="ms-halo" cx="100" cy="100" r="62" fill="url(#ms-halo)" />
        <g className="ms-moon">
          <g className="ms-half ms-left" clipPath="url(#ms-left)"><Moon /></g>
          <g className="ms-half ms-right" clipPath="url(#ms-right)"><Moon /></g>
        </g>

        <g className="ms-bolt">
          <polyline points={BOLT_PTS} pathLength="1" className="ms-b ms-b-glow" />
          <polyline points={BOLT_PTS} pathLength="1" className="ms-b ms-b-body" />
          <polyline points={BOLT_PTS} pathLength="1" className="ms-b ms-b-core" />
        </g>

        <g transform={`translate(${HIT[0]} ${HIT[1]})`}>
          <circle className="ms-pop" r="16" />
          <circle className="ms-ring ms-ring-a" r="48" />
          <circle className="ms-ring ms-ring-b" r="72" />
          {PARTS.map((p, i) => (
            <polygon
              key={i}
              className="ms-part"
              points={`0,${-p.s} ${p.s * 0.7},0 0,${p.s} ${-p.s * 0.7},0`}
              fill={p.col}
              style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s` }}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
