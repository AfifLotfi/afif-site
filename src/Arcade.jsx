import { useEffect, useRef, useState } from 'react'
import { createFloorball } from './games/floorball.js'
import { createBasketball } from './games/basketball.js'
import { createFootball } from './games/football.js'
import { createSilat } from './games/silat.js'
import { createTicTacToe } from './games/tictactoe.js'
import { W, H } from './games/engine.js'
import PageHead from './Music'

const SPACE = { ' ': 'action', Enter: 'action' }

const GAMES = [
  {
    id: 'floorball',
    emoji: '🏑',
    name: 'Floorball',
    make: createFloorball,
    story: 'Played this from Primary 3 all the way to Poly Year 1.',
    how: 'Shoot when the cross is away from the goalie. 5 shots.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Shoot', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'basketball',
    emoji: '🏀',
    name: 'Basketball',
    make: createBasketball,
    story: 'My comfort sport. Big Luka Doncic fan, so it is stepback threes.',
    how: 'Stop the meter in the green. 10 shots.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Release', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'football',
    emoji: '⚽',
    name: 'Football',
    make: createFootball,
    story: 'I love watching it and playing it for fun. Man City all day.',
    how: 'Keepy uppy: press as the ball reaches your boots. 3 misses and it is over.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Touch', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'silat',
    emoji: '🥋',
    name: 'Silat',
    make: createSilat,
    story: 'Newly picked up, and I am training to compete in it.',
    how: 'First to 10. Punch is 1, kick is 2, takedown is 3 but only after you catch a kick. Block or catch the CPU kicks, and resist its takedowns.',
    keys: { j: 'punch', k: 'kick', l: 'takedown', a: 'block', s: 'catch', d: 'resist', ' ': 'action', Enter: 'action' },
    rows: [
      { label: 'Attack', buttons: [
        { label: 'Punch', name: 'punch', hint: 'J' },
        { label: 'Kick', name: 'kick', hint: 'K' },
        { label: 'Takedown', name: 'takedown', hint: 'L' },
      ] },
      { label: 'Defend', buttons: [
        { label: 'Block', name: 'block', hint: 'A' },
        { label: 'Catch', name: 'catch', hint: 'S' },
        { label: 'Resist', name: 'resist', hint: 'D' },
      ] },
    ],
  },
  {
    id: 'tictactoe',
    emoji: '⭕',
    name: 'Tic-Tac-Toe',
    make: createTicTacToe,
    story: 'A group project from uni that I built with my teammates, rebuilt here.',
    how: 'You are X and the algorithm is O. Easy and Medium use a Naive Bayes model trained on all 958 finished boards, Hard is minimax with a few random slips, and Impossible is pure minimax. Score is your win streak, draws keep it alive.',
    keys: {
      ' ': 'action', Enter: 'action',
      1: 'c0', 2: 'c1', 3: 'c2', 4: 'c3', 5: 'c4', 6: 'c5', 7: 'c6', 8: 'c7', 9: 'c8',
      e: 'd0', m: 'd1', h: 'd2', i: 'd3',
    },
    rows: [
      { label: 'Level', buttons: [
        { label: 'Easy', name: 'd0', hint: 'E' },
        { label: 'Medium', name: 'd1', hint: 'M' },
        { label: 'Hard', name: 'd2', hint: 'H' },
        { label: 'Impossible', name: 'd3', hint: 'I' },
      ] },
    ],
  },
]

const bestKey = (id) => `afif-best-${id}`
function loadBest(id) {
  try {
    return Number(localStorage.getItem(bestKey(id))) || 0
  } catch {
    return 0
  }
}

function Stage({ def, onBest }) {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const gameRef = useRef(null)
  // keep the latest callback without restarting the game whenever the page re-renders
  const onBestRef = useRef(onBest)
  useEffect(() => {
    onBestRef.current = onBest
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const game = def.make()
    gameRef.current = game
    let raf = 0
    let last = performance.now()
    let visible = true
    let wasOver = false

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      last = performance.now()
    })
    io.observe(canvas)

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      game.update(dt)
      game.draw(ctx)
      const over = game.phase === 'over'
      if (over && !wasOver) onBestRef.current(def.id, game.score)
      wasOver = over
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [def])

  const press = (name, arg) => gameRef.current?.input(name, arg)
  // canvas position in game pixels, for games that need to know where you clicked
  const spot = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  return (
    <div
      className="arcade-stage"
      ref={wrapRef}
      tabIndex={0}
      onPointerEnter={() => wrapRef.current?.focus({ preventScroll: true })}
      onKeyDown={(e) => {
        const name = def.keys[e.key] ?? def.keys[e.key.toLowerCase()]
        if (!name) return
        e.preventDefault()
        if (!e.repeat) press(name)
      }}
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="arcade-canvas"
        onPointerDown={(e) => press('action', spot(e))}
        onPointerMove={(e) => gameRef.current?.hover(...Object.values(spot(e)))}
        onPointerLeave={() => gameRef.current?.hover(-1, -1)}
        aria-label={`${def.name} mini game`}
      />
      {def.rows.map((row, i) => (
        <div className="arcade-buttons" key={i}>
          {row.label && <span className="arcade-row">{row.label}</span>}
          {row.buttons.map((b) => (
            <button key={b.name} className="arcade-btn" onPointerDown={(e) => { e.preventDefault(); press(b.name) }}>
              {b.label} <kbd>{b.hint}</kbd>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}


// Little pixel scenes for the game select tiles. Plain shapes, drawn for this site.
const SCENES = {
  floorball: (
    <>
      <rect width="160" height="100" fill="#243b63" />
      <rect y="62" width="160" height="38" fill="#c08a52" />
      {[70, 78, 86, 94].map((y) => <rect key={y} y={y} width="160" height="1" fill="#a87340" />)}
      <rect x="52" y="22" width="56" height="40" fill="#14161c" />
      <rect x="52" y="22" width="56" height="4" fill="#d9413f" />
      <rect x="52" y="22" width="4" height="40" fill="#d9413f" />
      <rect x="104" y="22" width="4" height="40" fill="#d9413f" />
      {[34, 42, 50].map((y) => <rect key={y} x="56" y={y} width="48" height="1" fill="#4a4f5c" />)}
      {[66, 78, 90].map((x) => <rect key={x} x={x} y="26" width="1" height="36" fill="#4a4f5c" />)}
      <rect x="74" y="40" width="12" height="22" fill="#ffd23f" />
      <rect x="76" y="34" width="8" height="8" fill="#e0b080" />
      <rect x="30" y="74" width="34" height="3" fill="#2b2b2b" />
      <rect x="62" y="70" width="3" height="8" fill="#2b2b2b" />
      <rect x="66" y="76" width="6" height="6" fill="#fff" />
    </>
  ),
  basketball: (
    <>
      <rect width="160" height="100" fill="#2b2f4a" />
      <rect y="58" width="160" height="42" fill="#d98a3d" />
      <rect y="58" width="160" height="2" fill="#fff" opacity="0.7" />
      <rect x="62" y="18" width="40" height="26" fill="#f2f2f2" />
      <rect x="62" y="18" width="40" height="2" fill="#1b1b1b" />
      <rect x="62" y="42" width="40" height="2" fill="#1b1b1b" />
      <rect x="62" y="18" width="2" height="26" fill="#1b1b1b" />
      <rect x="100" y="18" width="2" height="26" fill="#1b1b1b" />
      <rect x="74" y="30" width="16" height="2" fill="#e8472b" />
      <rect x="74" y="32" width="2" height="10" fill="#e8472b" />
      <rect x="88" y="32" width="2" height="10" fill="#e8472b" />
      {[34, 37, 40].map((y) => <rect key={y} x="76" y={y} width="12" height="1" fill="#fff" opacity="0.8" />)}
      <rect x="76" y="62" width="14" height="14" rx="7" fill="#f08a24" stroke="#1b1b1b" strokeWidth="2" />
      <rect x="82" y="62" width="2" height="14" fill="#1b1b1b" />
    </>
  ),
  football: (
    <>
      <rect width="160" height="100" fill="#7fd0f0" />
      <rect y="50" width="160" height="50" fill="#3f9e48" />
      {[0, 40, 80, 120].map((x) => <rect key={x} x={x} y="50" width="20" height="50" fill="#368c40" />)}
      <rect x="40" y="26" width="80" height="3" fill="#fff" />
      <rect x="40" y="26" width="3" height="30" fill="#fff" />
      <rect x="117" y="26" width="3" height="30" fill="#fff" />
      {[34, 42, 50].map((y) => <rect key={y} x="43" y={y} width="74" height="1" fill="#fff" opacity="0.5" />)}
      <rect x="68" y="66" width="22" height="22" rx="11" fill="#fff" stroke="#1b1b1b" strokeWidth="2" />
      <rect x="76" y="72" width="6" height="6" fill="#1b1b1b" />
    </>
  ),
  silat: (
    <>
      <rect width="160" height="100" fill="#ecebe8" />
      <rect y="40" width="160" height="14" fill="#c4262e" />
      <rect y="54" width="160" height="46" fill="#2f6fd1" />
      <rect x="138" y="54" width="22" height="10" fill="#f2cf3c" />
      <rect x="0" y="54" width="22" height="10" fill="#f2cf3c" />
      <ellipse cx="80" cy="76" rx="74" ry="18" fill="none" stroke="#fff" strokeWidth="2" />
      <rect x="52" y="30" width="14" height="34" fill="#1a1a1a" />
      <rect x="54" y="20" width="10" height="10" fill="#e0b080" />
      <rect x="52" y="16" width="14" height="5" fill="#1a1a1a" />
      <rect x="52" y="36" width="14" height="18" fill="#2c62e0" />
      {[40, 44, 48, 52].map((y) => <rect key={y} x="52" y={y} width="14" height="1.5" fill="#173c99" />)}
      <rect x="66" y="40" width="14" height="5" fill="#1a1a1a" />
      <rect x="94" y="30" width="14" height="34" fill="#1a1a1a" />
      <rect x="96" y="20" width="10" height="10" fill="#d8a273" />
      <rect x="94" y="16" width="14" height="5" fill="#222" />
      <rect x="94" y="36" width="14" height="18" fill="#d62828" />
      {[40, 44, 48, 52].map((y) => <rect key={y} x="94" y={y} width="14" height="1.5" fill="#8f1717" />)}
      <rect x="80" y="44" width="14" height="5" fill="#1a1a1a" />
      <rect x="52" y="64" width="6" height="12" fill="#1a1a1a" />
      <rect x="60" y="64" width="6" height="12" fill="#1a1a1a" />
      <rect x="94" y="64" width="6" height="12" fill="#1a1a1a" />
      <rect x="102" y="64" width="6" height="12" fill="#1a1a1a" />
    </>
  ),
  tictactoe: (
    <>
      <rect width="160" height="100" fill="#173a40" />
      {[62, 98].map((x) => <rect key={x} x={x} y="12" width="4" height="76" fill="#d9f2ee" />)}
      {[36, 62].map((y) => <rect key={y} x="30" y={y} width="100" height="4" fill="#d9f2ee" />)}
      <path d="M38 18l16 14M54 18L38 32" stroke="#ff8fab" strokeWidth="4" fill="none" />
      <circle cx="80" cy="50" r="9" stroke="#ffd23f" strokeWidth="4" fill="none" />
      <path d="M106 66l16 14M122 66l-16 14" stroke="#ff8fab" strokeWidth="4" fill="none" />
      <circle cx="46" cy="75" r="9" stroke="#ffd23f" strokeWidth="4" fill="none" />
    </>
  ),
}

function Scene({ id }) {
  return (
    <svg className="cab-scene" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      {SCENES[id]}
    </svg>
  )
}

const LOAD_MS = 650

// Game select, then a short loading screen, then the game. Switching games from inside also loads.
export default function Arcade() {
  const [view, setView] = useState(null) // id of the game on screen, or null for the select screen
  const [loading, setLoading] = useState(null) // id of the game that is loading
  const [hi, setHi] = useState(GAMES[0].id) // the highlighted tile on the select screen
  const [best, setBest] = useState(() => Object.fromEntries(GAMES.map((g) => [g.id, loadBest(g.id)])))
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])


  const launch = (id) => {
    clearTimeout(timer.current)
    setLoading(id)
    const ms = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 150 : LOAD_MS
    timer.current = setTimeout(() => {
      setView(id)
      setLoading(null)
    }, ms)
  }
  const back = () => {
    clearTimeout(timer.current)
    setLoading(null)
    setView(null)
  }

  // the terminal's "play <game>" command: it leaves the id here, or sends an event if the arcade is already open
  useEffect(() => {
    const start = (id) => {
      if (!GAMES.some((g) => g.id === id)) return
      setHi(id)
      launch(id)
    }
    if (window.afifPlay) {
      const id = window.afifPlay
      window.afifPlay = null
      start(id)
    }
    const on = (e) => {
      window.afifPlay = null
      start(e.detail)
    }
    window.addEventListener('afif-play', on)
    return () => window.removeEventListener('afif-play', on)
  }, []) // eslint-disable-line

  const onBest = (id, score) => {
    setBest((b) => {
      if (score <= (b[id] || 0)) return b
      try {
        localStorage.setItem(bestKey(id), String(score))
      } catch {
        /* storage can be blocked, the score just will not persist */
      }
      return { ...b, [id]: score }
    })
  }

  const pick = (id) => {
    // on touch screens there is no hover, so the first tap shows the story and the second starts the game
    if (window.matchMedia?.('(hover: none)').matches && hi !== id) setHi(id)
    else launch(id)
  }

  const shown = GAMES.find((g) => g.id === (loading ?? view))
  const hiDef = GAMES.find((g) => g.id === hi)

  return (
    <section id="arcade" className="page-section">
      <PageHead title="Arcade" mood="arcade" />

      {loading ? (
        <div className="loading-screen" role="status" aria-live="polite">
          <span className="loading-emoji">{shown.emoji}</span>
          <p className="loading-name">Loading {shown.name}</p>
          <div className="loading-bar"><i style={{ animationDuration: `${LOAD_MS}ms` }} /></div>
          <p className="loading-tip">{shown.how}</p>
        </div>
      ) : view ? (
        <div className="arcade-play">
          <div className="arcade-top">
            <button className="arcade-back" onClick={back}>← All games</button>
            <div className="tabs mini-tabs" role="tablist">
              {GAMES.map((g) => (
                <button key={g.id} role="tab" aria-selected={g.id === view} aria-label={g.name} title={g.name} className={`tab ${g.id === view ? 'on' : ''}`} onClick={() => g.id !== view && launch(g.id)}>
                  {g.emoji}
                </button>
              ))}
            </div>
          </div>
          <div className="arcade-card">
            <h3 className="arcade-title">{shown.emoji} {shown.name}</h3>
            <Stage key={shown.id} def={shown} onBest={onBest} />
            <p className="arcade-blurb">{shown.how}</p>
            <p className="arcade-best">Your best: <strong>{best[shown.id] || 0}</strong></p>
          </div>
        </div>
      ) : (
        <div className="select">
          <div className="select-stage">
            <div className="select-title">
              <span>Select Game</span>
              <b className="select-count">{GAMES.length}</b>
            </div>
            <div className="select-grid">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  className={`cab ${hi === g.id ? 'on' : ''}`}
                  onMouseEnter={() => setHi(g.id)}
                  onFocus={() => setHi(g.id)}
                  onClick={() => pick(g.id)}
                  aria-label={`${g.name}. ${g.story}`}
                >
                  <span className="cab-plaque">{g.name}</span>
                  <span className="cab-screen">
                    <Scene id={g.id} />
                    <span className="cab-best">best {best[g.id] || 0}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="select-info" aria-live="polite">
            <strong>{hiDef.emoji} {hiDef.name}</strong>
            <p>{hiDef.story}</p>
            <button className="add" onClick={() => launch(hi)}>Play {hiDef.name}</button>
          </div>
        </div>
      )}
    </section>
  )
}
