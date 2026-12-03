import { useEffect, useRef, useState } from 'react'
import { createFloorball } from './games/floorball.js'
import { createBasketball } from './games/basketball.js'
import { createFootball } from './games/football.js'
import { createSilat } from './games/silat.js'
import { createTicTacToe } from './games/tictactoe.js'
import { W, H } from './games/engine.js'

const SPACE = { ' ': 'action', Enter: 'action' }

const GAMES = [
  {
    id: 'floorball',
    emoji: '🏑',
    name: 'Floorball',
    make: createFloorball,
    blurb: 'Played this from Primary 3 to Poly year 1. Shoot when the cross is away from the goalie. 5 shots.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Shoot', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'basketball',
    emoji: '🏀',
    name: 'Basketball',
    make: createBasketball,
    blurb: 'Big Luka Doncic fan, so it is stepback threes. Stop the meter in the green. 10 shots.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Release', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'football',
    emoji: '⚽',
    name: 'Football',
    make: createFootball,
    blurb: 'Man City all day. Keepy uppy: press as the ball reaches your boots. 3 misses and it is over.',
    keys: SPACE,
    rows: [{ buttons: [{ label: 'Touch', name: 'action', hint: 'Space' }] }],
  },
  {
    id: 'silat',
    emoji: '🥋',
    name: 'Silat',
    make: createSilat,
    blurb: 'What I train now. First to 10. Punch is 1, kick is 2, takedown is 3 but only after you catch a kick. Block or catch the CPU kicks, and resist its takedowns.',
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
    blurb: 'A group project from uni that I built with my teammates, rebuilt here. You are X and the algorithm is O. Easy and Medium use a Naive Bayes model trained on all 958 finished boards, Hard is minimax with a few random slips, and Impossible is pure minimax. Score is your win streak, draws keep it alive.',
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

export default function Arcade() {
  const [tab, setTab] = useState(0)
  const [best, setBest] = useState(() => Object.fromEntries(GAMES.map((g) => [g.id, loadBest(g.id)])))
  const def = GAMES[tab]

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

  return (
    <section id="arcade">
      <h2>Arcade</h2>
      <p className="lead">Sports I actually play and watch, plus one uni project, as tiny games. Click a game, then use the button or your keyboard.</p>
      <div className="tabs" role="tablist">
        {GAMES.map((g, i) => (
          <button key={g.id} role="tab" aria-selected={i === tab} className={`tab ${i === tab ? 'on' : ''}`} onClick={() => setTab(i)}>
            <span>{g.emoji}</span> {g.name}
          </button>
        ))}
      </div>
      <div className="arcade-card">
        <Stage key={def.id} def={def} onBest={onBest} />
        <p className="arcade-blurb">{def.blurb}</p>
        <p className="arcade-best">Your best: <strong>{best[def.id] || 0}</strong></p>
      </div>
    </section>
  )
}
