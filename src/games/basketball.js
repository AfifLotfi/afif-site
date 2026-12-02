import { W, H, px, disc, txt, sevens, clamp, lerp, makeGame } from './engine.js'
import { SKIN, HAIR } from '../data.js'

// Basketball: stop the meter inside the green zone. Deeper spots have a thinner zone.
// Three makes in a row triggers LUKA MODE (bonus points).
const SHOTS = 10
const SPOTS = [60]
const THREE_LINE = 96 // three point line, the shot is a stepback three from behind it
const RIM = { x: 194, y: 62 }
const FLIGHT = 0.8
const FLOOR = 116

export function createBasketball() {
  let s
  const nextSpot = () => SPOTS[0]
  const impl = {
    peek: () => s,
    title: 'BASKETBALL',
    intro: 'Stop the meter in the green.',
    start(g) {
      const x = nextSpot()
      s = {
        shot: 0, made: 0, streak: 0, t: 0, sub: 'aim', timer: 0, x,
        c: 0.55, w: 0.12, needle: 0, res: [], kind: '', ball: { x: 0, y: 0, vx: 0, vy: 0 },
        from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, net: 0, arm: 0, flash: 0,
      }
      setupShot(g)
      g.score = 0
    },
    input(g, name) {
      if (s.sub !== 'aim' || name !== 'action') return
      const e = Math.abs(s.needle - s.c)
      const before = s.needle < s.c
      s.arm = 0.6
      s.sub = 'fly'
      s.timer = 0
      s.from = { x: s.x + 8, y: 82 }
      if (e <= s.w * 0.35) { s.kind = 'swish'; s.to = { x: RIM.x, y: RIM.y + 4 } }
      else if (e <= s.w * 0.85) { s.kind = 'make'; s.to = { x: RIM.x + (Math.random() < 0.5 ? -3 : 3), y: RIM.y + 3 } }
      else if (e <= s.w * 1.4) { s.kind = 'rim'; s.to = { x: Math.random() < 0.5 ? RIM.x - 9 : RIM.x + 9, y: RIM.y - 1 } }
      else if (before) { s.kind = 'short'; s.to = { x: RIM.x - 22, y: 84 } }
      else { s.kind = 'long'; s.to = { x: 205, y: 52 } }
    },
    update(g, dt) {
      s.t += dt
      s.net = Math.max(0, s.net - dt)
      s.arm = Math.max(0, s.arm - dt)
      s.flash += dt
      if (s.sub === 'aim') {
        const speed = 1.1 + 0.07 * s.shot
        const ph = (s.t * speed) % 2
        s.needle = ph < 1 ? ph : 2 - ph
      } else if (s.sub === 'fly') {
        s.timer += dt
        const u = clamp(s.timer / FLIGHT, 0, 1)
        const dist = s.to.x - s.from.x
        s.ball.x = lerp(s.from.x, s.to.x, u)
        s.ball.y = lerp(s.from.y, s.to.y, u) - (30 + dist * 0.22) * 4 * u * (1 - u)
        if (u >= 1) {
          s.sub = 'after'
          s.timer = 0
          const k = s.kind
          if (k === 'swish' || k === 'make') {
            s.ball.vx = 0
            s.ball.vy = 30
            s.net = 0.35
            const pts = 3
            s.streak++
            s.made++
            g.score += pts
            s.res.push(true)
            g.pop(`SWISH +${pts}`, 150, 40, '#7CFC8A')
          } else {
            s.streak = 0
            s.res.push(false)
            if (k === 'rim') { s.ball.vx = s.to.x < RIM.x ? -40 : 25; s.ball.vy = -55 }
            else if (k === 'short') { s.ball.vx = 10; s.ball.vy = 20 }
            else { s.ball.vx = -45; s.ball.vy = -30 }
            g.pop('MISS', 150, 40, '#ff8fab')
          }
        }
      } else if (s.sub === 'after') {
        s.timer += dt
        const b = s.ball
        b.vy += 260 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.y > FLOOR) { b.y = FLOOR; b.vy *= -0.5; b.vx *= 0.7 }
        if (s.timer > 1.1) {
          s.shot++
          if (s.shot >= SHOTS) {
            g.finish(`${g.score} PTS, ${s.made}/${SHOTS} MADE`)
          } else {
            s.x = nextSpot()
            setupShot(g)
          }
        }
      }
    },
    draw(c, g) {
      // arena
      px(c, 0, 0, W, H, '#1d1b2b')
      for (let i = 0; i < 70; i++) {
        const x = (i * 37) % W
        const y = 6 + ((i * 53) % 40)
        px(c, x, y, 2, 2, i % 3 ? '#3a3552' : '#554a78')
      }
      px(c, 0, 52, W, 3, '#2c2840')
      // floor
      px(c, 0, 100, W, 50, '#c68642')
      for (let x = 0; x < W; x += 16) px(c, x, 100, 1, 50, 'rgba(0,0,0,0.12)')
      px(c, 0, 100, W, 2, '#8a5a2b')
      px(c, THREE_LINE, 100, 2, 50, '#fff7e6')
      // hoop
      px(c, 214, 20, 4, 96, '#555')
      px(c, 205, 34, 5, 32, '#f5f5f5')
      px(c, 205, 50, 5, 8, '#e63946')
      px(c, RIM.x - 9, RIM.y - 1, 18, 2, '#ff7a1a')
      px(c, 209 - 3, RIM.y, 5, 2, '#ff7a1a')
      const sway = s.net > 0 ? Math.sin(s.net * 50) * 1.5 : 0
      for (let i = 0; i < 5; i++) {
        px(c, RIM.x - 8 + i * 4 + (i % 2 ? sway : -sway), RIM.y + 1, 1, 9, '#eee')
      }
      px(c, RIM.x - 7 + sway, RIM.y + 5, 14, 1, '#ddd')
      // player
      const x = s.x
      const dribble = s.sub === 'aim' ? Math.abs(Math.sin(s.t * 7)) : 0
      px(c, x - 5, 100, 4, 16, '#f1f1f1')
      px(c, x + 1, 100, 4, 16, '#f1f1f1')
      px(c, x - 6, 114, 6, 3, '#fff')
      px(c, x, 114, 7, 3, '#fff')
      px(c, x - 5, 92, 10, 10, '#552583')
      px(c, x - 5, 80, 10, 13, '#552583')
      px(c, x - 5, 84, 10, 1, '#fdb927')
      sevens(c, x - 3, 86, '#fdb927')
      px(c, x - 3, 69, 7, 8, SKIN)
      px(c, x - 3, 67, 7, 3, HAIR)
      px(c, x - 4, 77, 9, 3, SKIN)
      if (s.arm > 0) {
        px(c, x + 3, 58, 3, 22, SKIN)
        px(c, x + 3, 80, 4, 3, '#552583')
      } else {
        px(c, x + 4, 82, 3, 10, SKIN)
      }
      // ball
      if (s.sub === 'aim') {
        const by = 112 - dribble * 24
        disc(c, x + 12, by, 4, '#ff7a1a')
        px(c, x + 8, Math.round(by), 9, 1, '#7a2f00')
        px(c, x + 12, Math.round(by) - 4, 1, 9, '#7a2f00')
      } else {
        disc(c, s.ball.x, s.ball.y, 4, '#ff7a1a')
        px(c, s.ball.x - 4, Math.round(s.ball.y), 9, 1, '#7a2f00')
        px(c, s.ball.x, Math.round(s.ball.y) - 4, 1, 9, '#7a2f00')
      }
      // meter
      const mx = 40
      const mw = 160
      px(c, mx - 2, 129, mw + 4, 12, '#1b1b1b')
      px(c, mx, 131, mw, 8, '#3b3550')
      const zx = mx + (s.c - s.w * 0.85) * mw
      px(c, zx, 131, s.w * 1.7 * mw, 8, '#2a9d4a')
      px(c, mx + (s.c - s.w * 0.35) * mw, 131, s.w * 0.7 * mw, 8, '#9dffb0')
      px(c, mx + s.needle * mw - 1, 127, 3, 14, '#fff')
      // hud
      txt(c, `PTS ${g.score}`, 6, 4, '#fff')
      txt(c, `SHOT ${Math.min(s.shot + 1, SHOTS)}/${SHOTS}`, 234, 4, '#fff', { align: 'right' })
      for (let i = 0; i < SHOTS; i++) {
        const col = i < s.res.length ? (s.res[i] ? '#7CFC8A' : '#ff4d6d') : '#555'
        px(c, 6 + i * 7, 16, 5, 3, col)
      }
    },
  }
  function setupShot(g) {
    s.sub = 'aim'
    s.t = 0
    s.needle = 0
    s.w = 0.07 // half width of the green zone
    s.c = 0.3 + Math.random() * 0.45
    void g
  }
  return makeGame('basketball', impl)
}
