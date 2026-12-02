import { W, H, px, disc, txt, hearts, clamp, rnd, makeGame } from './engine.js'
import { SKIN, HAIR } from '../data.js'

// Keepy-uppy in sky blue. Press when the ball reaches your boots. Closer to the
// middle of the boot zone is a PERFECT touch. Three drops and it is full time.
const ZONE_TOP = 98
const ZONE_BOT = 122
const SKY = '#6cabdd'

export function createFootball() {
  let s
  const impl = {
    peek: () => s,
    title: 'KEEPY UPPY',
    intro: 'Sky blue only. Keep it up.',
    start(g) {
      s = {
        x: 120, bx: 120, by: 20, vx: 0, vy: 0, lives: 3, juggles: 0, perfect: 0,
        cool: 0, kick: 0, t: 0, drop: 0, wait: 0, gravity: 220, toast: '',
      }
      g.score = 0
    },
    input(g, name) {
      if (name !== 'action' || s.wait > 0 || s.cool > 0) return
      const inZone = s.by >= ZONE_TOP && s.by <= ZONE_BOT && s.vy > 0
      if (!inZone) {
        s.cool = 0.4
        s.lives--
        g.pop('MISTIMED', clamp(s.bx, 30, 210), 80, '#ff4d6d')
        if (s.lives <= 0) g.finish(`${s.juggles} TOUCHES`)
        return
      }
      s.juggles++
      g.score = s.juggles
      s.gravity = Math.min(380, 220 + s.juggles * 5)
      const h = 78 + rnd(-6, 6)
      s.vy = -Math.sqrt(2 * s.gravity * h)
      s.vx = rnd(-50, 50)
      s.kick = 0.18
      s.cool = 0.12
    },
    update(g, dt) {
      s.t += dt
      s.cool = Math.max(0, s.cool - dt)
      s.kick = Math.max(0, s.kick - dt)
      if (s.wait > 0) {
        s.wait -= dt
        if (s.wait <= 0) {
          s.bx = rnd(80, 160)
          s.by = 10
          s.vx = 0
          s.vy = 0
        }
        return
      }
      s.vy += s.gravity * dt
      s.bx += s.vx * dt
      s.by += s.vy * dt
      if (s.bx < 18) { s.bx = 18; s.vx = Math.abs(s.vx) }
      if (s.bx > 222) { s.bx = 222; s.vx = -Math.abs(s.vx) }
      s.x += clamp(s.bx - s.x, -240 * dt, 240 * dt)
      if (s.by > 126) {
        s.lives--
        g.pop('DROPPED', clamp(s.bx, 30, 210), 90, '#ff4d6d')
        s.by = 126
        s.wait = 0.9
        s.vy = 0
        s.vx = 0
        if (s.lives <= 0) g.finish(`${s.juggles} TOUCHES`)
      }
    },
    draw(c, g) {
      // night sky + stands
      px(c, 0, 0, W, H, '#0b1d3a')
      px(c, 0, 30, W, 60, '#14284d')
      for (let i = 0; i < 160; i++) {
        const x = (i * 29) % W
        const y = 34 + ((i * 17) % 52)
        px(c, x, y, 2, 2, i % 4 === 0 ? '#6cabdd' : i % 5 === 0 ? '#e8f1f8' : '#223a66')
      }
      px(c, 0, 88, W, 6, '#0f1d38')
      // floodlights
      for (const lx of [24, 216]) {
        px(c, lx, 10, 2, 22, '#2a3b5c')
        px(c, lx - 5, 6, 12, 5, '#fff7c2')
      }
      // pitch
      px(c, 0, 94, W, 56, '#2d8a3e')
      for (let i = 0; i < 8; i++) if (i % 2) px(c, i * 30, 94, 30, 56, '#277a36')
      px(c, 0, 94, W, 1, '#e8f5e8')
      // zone hint
      px(c, 8, ZONE_TOP, 2, ZONE_BOT - ZONE_TOP, 'rgba(255,255,255,0.35)')
      px(c, 230, ZONE_TOP, 2, ZONE_BOT - ZONE_TOP, 'rgba(255,255,255,0.35)')
      // shadow
      const sh = clamp(1 - (126 - s.by) / 130, 0.3, 1)
      c.fillStyle = `rgba(0,0,0,${0.35 * sh})`
      c.fillRect(Math.round(s.bx) - Math.round(5 * sh), 130, Math.round(10 * sh), 2)
      // player
      const x = Math.round(s.x)
      const lift = s.kick > 0 ? 6 : 0
      px(c, x - 5, 112, 4, 8, '#f1f1f1')
      px(c, x - 5, 120, 4, 3, '#111')
      px(c, x + 1, 112 - lift, 4, 8, '#f1f1f1')
      px(c, x + 1, 120 - lift, 5, 3, '#111')
      px(c, x - 5, 104, 10, 9, '#ffffff')
      px(c, x - 6, 93, 12, 12, SKY)
      px(c, x - 9, 95, 3, 8, SKY)
      px(c, x + 6, 95, 3, 8, SKY)
      px(c, x - 9, 102, 3, 2, SKIN)
      px(c, x + 6, 102, 3, 2, SKIN)
      px(c, x - 3, 83, 7, 9, SKIN)
      px(c, x - 3, 81, 7, 4, HAIR)
      px(c, x - 1, 88, 1, 1, '#111')
      px(c, x + 2, 88, 1, 1, '#111')
      // ball
      disc(c, s.bx, s.by, 4, '#f7f7f7')
      px(c, s.bx - 1, s.by - 1, 3, 3, '#222')
      px(c, s.bx - 4, s.by + 1, 2, 2, '#999')
      px(c, s.bx + 3, s.by - 2, 2, 2, '#999')
      // hud
      txt(c, `TOUCHES ${s.juggles}`, 6, 4, '#fff')
      hearts(c, 190, 4, s.lives, 3)
      void g
    },
  }
  return makeGame('football', impl)
}
