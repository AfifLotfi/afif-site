import { useEffect, useRef, useState } from 'react'
import { createFloorball } from './games/floorball.js'
import { createBasketball } from './games/basketball.js'
import { createFootball } from './games/football.js'
import { createSilat } from './games/silat.js'
import { createTicTacToe } from './games/tictactoe.js'
import { W, H } from './games/engine.js'
import MusicToggle from './Music'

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
      <div className="page-head">
        <h2>Arcade</h2>
        <MusicToggle />
      </div>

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
          <p className="lead">Pick a game. Each one is a bit of me, as a tiny game.</p>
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
                <span className="cab-emoji">{g.emoji}</span>
                <span className="cab-name">{g.name}</span>
                <span className="cab-best">best {best[g.id] || 0}</span>
              </button>
            ))}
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
