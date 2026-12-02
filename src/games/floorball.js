import { W, H, px, disc, txt, clamp, lerp, easeOut, makeGame } from './engine.js'
import { SKIN, HAIR } from '../data.js'

// Floorball shootout: a crosshair sweeps the goal, press to shoot, beat the goalie.
const SHOTS = 5
const GOAL = { x: 90, y: 22, w: 60, h: 22 } // inner goal mouth
const FLIGHT = 0.45

export function createFloorball() {
  let s
  const impl = {
    peek: () => s,
    title: 'FLOORBALL',
    intro: 'Beat the goalie. 5 shots.',
    start(g) {
      s = {
        shot: 0, goals: 0, t: 0, sub: 'aim', timer: 0,
        tx: 120, ty: 33, fx: 120, fy: 33, gx: 120, gx0: 120, gxEnd: 120,
        res: [], swing: 0, ripple: 0, msg: '',
      }
      g.score = 0
    },
    input(g, name) {
      if (s.sub !== 'aim' || name !== 'action') return
      const dx = s.tx - 120
      s.fx = s.tx
      s.fy = s.ty
      s.sub = 'fly'
      s.timer = 0
      s.swing = 0.25
      s.gx0 = s.gx
      const dive = 40 + 9 * s.shot
      s.gxEnd = s.gx0 + clamp(s.tx - s.gx0, -dive * FLIGHT, dive * FLIGHT)
      if (Math.abs(dx) > 30) s.out = 'MISS!'
      else if (Math.abs(s.gxEnd - s.tx) < 7) s.out = 'SAVED!'
      else s.out = 'GOAL!'
    },
    update(g, dt) {
      s.t += dt
      s.swing = Math.max(0, s.swing - dt)
      s.ripple = Math.max(0, s.ripple - dt)
      const lvl = s.shot
      if (s.sub === 'aim') {
        s.tx = 120 + 46 * Math.sin(s.t * (2.0 + 0.35 * lvl))
        s.gx = 120 + 24 * Math.sin(s.t * (1.3 + 0.25 * lvl))
      } else if (s.sub === 'fly') {
        s.timer += dt
        const u = clamp(s.timer / FLIGHT, 0, 1)
        s.gx = lerp(s.gx0, s.gxEnd, easeOut(u))
        if (u >= 1) {
          s.sub = 'result'
          s.timer = 0
          const goal = s.out === 'GOAL!'
          if (goal) {
            s.goals++
            g.score = s.goals
            s.ripple = 0.5
          }
          s.res.push(goal)
          g.pop(s.out, goal ? 120 : clamp(s.fx, 40, 200), 60, goal ? '#7CFC8A' : '#ff8fab')
        }
      } else if (s.sub === 'result') {
        s.timer += dt
        if (s.timer > 1.0) {
          s.shot++
          if (s.shot >= SHOTS) g.finish(`${s.goals}/${SHOTS} GOALS`)
          else {
            s.sub = 'aim'
            s.t = 0
          }
        }
      }
    },
    draw(c) {
      // floor + boards
      px(c, 0, 0, W, H, '#c98f55')
      for (let y = 20; y < H; y += 12) px(c, 0, y, W, 1, 'rgba(0,0,0,0.08)')
      px(c, 0, 0, W, 20, '#2b5d8a')
      for (let x = 0; x < W; x += 24) px(c, x, 6, 12, 8, '#e8f1f8')
      px(c, 0, 18, W, 3, '#1b3a57')
      // goal net
      px(c, GOAL.x - 2, GOAL.y - 2, GOAL.w + 4, GOAL.h + 4, '#2c2c3a')
      const rip = s.ripple > 0 ? Math.sin(s.ripple * 40) * 1 : 0
      for (let x = GOAL.x; x < GOAL.x + GOAL.w; x += 4) px(c, x + rip, GOAL.y, 1, GOAL.h, '#8d8da0')
      for (let y = GOAL.y; y < GOAL.y + GOAL.h; y += 4) px(c, GOAL.x, y, GOAL.w, 1, '#8d8da0')
      // frame
      px(c, GOAL.x - 3, GOAL.y - 3, 3, GOAL.h + 6, '#e63946')
      px(c, GOAL.x + GOAL.w, GOAL.y - 3, 3, GOAL.h + 6, '#e63946')
      px(c, GOAL.x - 3, GOAL.y - 3, GOAL.w + 6, 3, '#e63946')
      // goalie
      const gx = s.gx
      const diving = s.sub === 'fly' || s.sub === 'result'
      px(c, gx - 4, 33, 3, 11, '#222')
      px(c, gx + 1, 33, 3, 11, '#222')
      px(c, gx - 5, 26, 10, 9, '#ffd23f')
      if (diving) {
        px(c, gx - 12, 27, 7, 3, '#ffd23f')
        px(c, gx + 5, 27, 7, 3, '#ffd23f')
      } else {
        px(c, gx - 8, 28, 3, 6, '#ffd23f')
        px(c, gx + 5, 28, 3, 6, '#ffd23f')
      }
      px(c, gx - 3, 20, 6, 6, '#f1f1f1')
      px(c, gx - 3, 22, 6, 1, '#222')
      // player (from behind)
      const px0 = 120
      px(c, px0 - 5, 130, 4, 8, '#222')
      px(c, px0 + 1, 130, 4, 8, '#222')
      px(c, px0 - 6, 118, 12, 13, '#2a9d8f')
      px(c, px0 - 4, 109, 8, 9, HAIR)
      px(c, px0 - 4, 115, 8, 2, SKIN)
      // stick
      const sw = s.swing > 0 ? (0.25 - s.swing) / 0.25 : 0
      const sx = px0 + 6 - sw * 4
      for (let i = 0; i < 22; i++) px(c, sx - i * 0.35 + sw * i * 0.2, 126 - i * 0.9, 2, 1, '#2b2b2b')
      px(c, px0 - 6, 128, 9, 2, '#2b2b2b')
      // ball
      let bx = 120
      let by = 120
      let br = 4
      if (s.sub === 'fly' || s.sub === 'result') {
        const u = s.sub === 'fly' ? easeOut(clamp(s.timer / FLIGHT, 0, 1)) : 1
        bx = lerp(120, s.fx, u)
        by = lerp(120, s.fy, u)
        br = Math.round(lerp(4, 2, u))
      }
      disc(c, bx, by, br, '#f5f5f5')
      disc(c, bx - 1, by - 1, Math.max(0, br - 3), '#c7c7c7')
      if (br >= 3) {
        px(c, bx - 2, by, 1, 1, '#888')
        px(c, bx + 1, by + 1, 1, 1, '#888')
      }
      // crosshair
      if (s.sub === 'aim') {
        const col = Math.floor(s.t * 8) % 2 ? '#ff4d6d' : '#fff'
        px(c, s.tx - 5, s.ty, 3, 1, col)
        px(c, s.tx + 3, s.ty, 3, 1, col)
        px(c, s.tx, s.ty - 5, 1, 3, col)
        px(c, s.tx, s.ty + 3, 1, 3, col)
        px(c, s.tx, s.ty, 1, 1, col)
      }
      // hud
      txt(c, `GOALS ${s.goals}`, 234, 4, '#fff', { align: 'right' })
      for (let i = 0; i < SHOTS; i++) {
        const col = i < s.res.length ? (s.res[i] ? '#7CFC8A' : '#ff4d6d') : '#444'
        disc(c, 10 + i * 9, 142, 3, col)
      }
          },
  }
  return makeGame('floorball', impl)
}
