// Tiny helpers shared by the arcade games. Everything is drawn with 1px-aligned
// rectangles on a 240x150 canvas that CSS scales up with pixelated rendering.

export const W = 240
export const H = 150

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const rnd = (a, b) => a + Math.random() * (b - a)
export const easeOut = (t) => 1 - (1 - t) * (1 - t)

export function px(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(Math.round(x), Math.round(y), w, h)
}

// pixel-perfect disc (no antialiasing)
export function disc(c, x, y, r, col) {
  c.fillStyle = col
  const cx = Math.round(x)
  const cy = Math.round(y)
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy + 0.5))
    c.fillRect(cx - half, cy + dy, half * 2 + 1, 1)
  }
}

export function txt(c, s, x, y, col = '#fff', o = {}) {
  const { align = 'left', size = 8, shadow = '#000' } = o
  c.font = `bold ${size}px "Courier New", monospace`
  c.textAlign = align
  c.textBaseline = 'top'
  if (shadow) {
    c.fillStyle = shadow
    c.fillText(s, Math.round(x) + 1, Math.round(y) + 1)
  }
  c.fillStyle = col
  c.fillText(s, Math.round(x), Math.round(y))
}

// 3x5 pixel digit used for jersey numbers
const SEVEN = ['111', '001', '010', '010', '010']
export function sevens(c, x, y, col) {
  for (let n = 0; n < 2; n++) {
    SEVEN.forEach((row, ry) => {
      for (let rx = 0; rx < 3; rx++) if (row[rx] === '1') px(c, x + n * 4 + rx, y + ry, 1, 1, col)
    })
  }
}

export function hearts(c, x, y, have, max) {
  for (let i = 0; i < max; i++) {
    const col = i < have ? '#ff4d6d' : '#4a4a5a'
    const hx = x + i * 10
    px(c, hx + 1, y, 2, 2, col)
    px(c, hx + 5, y, 2, 2, col)
    px(c, hx, y + 1, 8, 3, col)
    px(c, hx + 1, y + 4, 6, 1, col)
    px(c, hx + 2, y + 5, 4, 1, col)
    px(c, hx + 3, y + 6, 2, 1, col)
  }
}

// shared screen overlay for ready / over phases
export function overlay(c, title, line1, line2, t) {
  c.fillStyle = 'rgba(10,10,20,0.72)'
  c.fillRect(0, 0, W, H)
  px(c, 30, 40, 180, 70, '#fff7e6')
  px(c, 32, 42, 176, 66, '#1b1b1b')
  txt(c, title, W / 2, 48, '#ffd23f', { align: 'center', size: 12 })
  txt(c, line1, W / 2, 68, '#fff', { align: 'center', size: 8 })
  if (line2 && Math.floor(t * 2.5) % 2 === 0) txt(c, line2, W / 2, 88, '#ff8fab', { align: 'center', size: 8 })
}

// Wraps a game: handles the ready / play / over phases so each game only
// describes its own rules. `impl` supplies start(), update(dt), draw(c), input(name).
export function makeGame(id, impl) {
  const g = {
    id,
    W,
    H,
    phase: 'ready',
    score: 0,
    clock: 0,
    overAt: 0,
    summary: '',
    popups: [],
  }
  g.peek = () => impl.peek?.()
  g.pop = (text, x, y, col = '#ffd23f') => g.popups.push({ text, x, y, col, t: 0 })
  g.hover = (x, y) => impl.hover?.(g, x, y)
  // `arg` is optional extra data from the caller (a click position for board games).
  // `fresh` tells the game this input just started a new round, so it can ignore plain clicks.
  // The tap or key that starts a round only starts it, it does not also count as the first shot or move.
  // The one exception is a difficulty button (d0 to d3), which sets the level and starts at once.
  const starter = (name, arg) => {
    if (/^d\d$/.test(name)) impl.input(g, name, arg, true)
  }
  g.input = (name, arg) => {
    if (g.phase === 'ready') {
      g.phase = 'play'
      g.score = 0
      g.popups.length = 0
      impl.start(g)
      starter(name, arg)
      return
    }
    if (g.phase === 'over') {
      if (g.clock - g.overAt > 0.6) {
        g.phase = 'play'
        g.score = 0
        g.popups.length = 0
        impl.start(g)
        starter(name, arg)
      }
      return
    }
    impl.input(g, name, arg, false)
  }
  g.finish = (summary) => {
    g.phase = 'over'
    g.summary = summary
    g.overAt = g.clock
  }
  g.update = (dt) => {
    g.clock += dt
    if (g.phase === 'play') impl.update(g, dt)
    g.popups.forEach((p) => (p.t += dt))
    g.popups = g.popups.filter((p) => p.t < 1.1)
  }
  g.draw = (c) => {
    c.imageSmoothingEnabled = false
    impl.draw(c, g)
    g.popups.forEach((p) => txt(c, p.text, p.x, p.y - p.t * 14, p.col, { align: 'center', size: 9 }))
    if (g.phase === 'ready') overlay(c, impl.title, impl.intro, 'TAP OR PRESS SPACE', g.clock)
    if (g.phase === 'over' && !impl.ownOver) overlay(c, 'FULL TIME', g.summary, g.clock - g.overAt > 0.6 ? 'TAP TO PLAY AGAIN' : '', g.clock)
  }
  impl.start(g) // initial state so the ready screen can draw a scene behind the overlay
  g.score = 0
  return g
}
