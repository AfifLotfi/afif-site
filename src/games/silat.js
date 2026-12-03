import { W, H, px, txt, clamp, rnd, makeGame } from './engine.js'
import { SKIN } from '../data.js'

// Silat sparring vs the CPU. First to 10 points.
//  Attack:  punch = 1, kick = 2, takedown = 3 (only after you catch a kick).
//  Defend:  block anything, catch a kick (then you have 5s to try a takedown),
//           resist when the CPU tries to take you down.
const WIN = 10
const FLOOR = 118
const PX = 78
const OX = 162
const HOLD = 5
// Competition look: both fighters in black with a striped protective vest, one red and one blue,
// on a blue mat inside a white ring, with a yellow mat patch and a red board behind.
const VEST_RED = ['#d62828', '#8f1717']
const VEST_BLUE = ['#2c62e0', '#173c99']
const K = 2

function fighter(c, x, y, o) {
  const { dir = 1, pose = 'idle', suit, vest, skin, hair, hurt = false } = o
  const body = hurt ? '#ff8a8a' : suit
  // rectangle in the fighter's own units, mirrored by facing direction
  const R = (dx, w, ry, h, col) => {
    const ww = w * K
    px(c, dir > 0 ? x + dx * K : x - dx * K - ww, y + ry * K, ww, h * K, col)
  }
  // protective vest: a solid block with darker bands across it, like the real thing
  const V = (dx, w, ry, h) => {
    R(dx, w, ry, h, hurt ? '#ffc4c4' : vest[0])
    for (let r = 1; r < h; r += 3) R(dx, w, ry + r, 1, hurt ? '#ff9a9a' : vest[1])
  }
  if (pose === 'down') {
    R(0, 12, -5, 5, body)
    R(-13, 14, -8, 8, body)
    V(-12, 12, -8, 8)
    R(-21, 8, -9, 8, skin)
    R(-22, 4, -10, 4, hair)
    return
  }
  const lean = pose === 'hit' ? -3 : pose === 'punch' ? 1 : pose === 'kick' ? -2 : pose === 'windpunch' ? -1 : 0
  const L = (dx) => dx + lean
  // legs
  if (pose === 'kick') {
    R(L(-5), 4, -12, 12, body)
    R(L(2), 17, -17, 5, body)
    R(L(17), 4, -18, 6, skin)
  } else if (pose === 'windkick') {
    R(L(-5), 4, -12, 12, body)
    R(L(2), 8, -16, 5, body)
    R(L(2), 4, -12, 8, body)
  } else if (pose === 'catch') {
    R(L(-7), 4, -12, 12, body)
    R(L(4), 4, -12, 12, body)
  } else {
    R(L(-5), 4, -12, 12, body)
    R(L(2), 4, -12, 12, body)
  }
  // torso, sash, head
  R(L(-4), 9, -25, 13, body)
  V(L(-4), 9, -24, 11)
  R(L(-3), 7, -33, 8, skin)
  R(L(-3), 7, -34, 3, hair)
  R(L(-4), 9, -31, 1, '#fff') // headband
  R(L(2), 1, -30, 1, '#111')
  // arms
  if (pose === 'punch') {
    R(L(3), 15, -24, 3, body)
    R(L(17), 4, -25, 5, skin)
  } else if (pose === 'windpunch') {
    R(L(-9), 6, -23, 3, body)
    R(L(-11), 3, -24, 5, skin)
  } else if (pose === 'block') {
    R(L(3), 3, -34, 12, body)
    R(L(6), 3, -32, 10, body)
    R(L(3), 3, -36, 3, skin)
  } else if (pose === 'catch') {
    R(L(3), 14, -17, 3, body)
    R(L(16), 3, -18, 5, skin)
  } else {
    R(L(3), 7, -23, 3, body)
    R(L(9), 3, -24, 5, skin)
  }
}

export function createSilat() {
  let s
  const gap = () => {
    const base = Math.max(1.4, 3.0 - 0.2 * s.round) // quiet time for the player to attack
    return rnd(base, base + 1)
  }
  const impl = {
    peek: () => s,
    title: 'SILAT',
    intro: 'First to 10 points wins.',
    start() {
      s = {
        round: 1, me: 0, cpu: 0, sub: 'neutral', timer: 0, cpuWait: 2.5, pCool: 0, dCool: 0, rCool: 0,
        kind: 'punch', tele: 0.8, out: 'hit', holdT: 0, tdWait: 0, tdTele: 0,
        pPose: 'idle', oPose: 'idle', pFlash: 0, oFlash: 0, atk: 'punch', t: 0, lunge: 0,
      }
    },
    input(g, name) {
      const lvl = s.round
      if ((name === 'punch' || name === 'kick') && s.sub === 'neutral' && s.pCool <= 0) {
        s.atk = name
        s.sub = 'pAtk'
        s.timer = 0.35
        s.lunge = 0.35
        s.pPose = name
        s.pCool = 0.7
        const blockP = Math.min(0.6, 0.25 + 0.07 * lvl)
        const catchP = name === 'kick' ? Math.min(0.3, 0.12 + 0.04 * lvl) : 0
        const r = Math.random()
        s.out = r < catchP ? 'caught' : r < catchP + blockP ? 'blocked' : 'hit'
        return
      }
      if (name === 'takedown' && s.sub === 'holdYou') {
        const resistP = Math.min(0.55, 0.28 + 0.04 * lvl)
        if (Math.random() < resistP) {
          g.pop('RESISTED', OX, 52, '#ff8fab')
          recover(0.6)
        } else {
          award(g, 'me', 3, 'TAKEDOWN! +3')
          s.oPose = 'down'
          s.pPose = 'idle'
          s.sub = 'down'
          s.timer = 1.1
          checkEnd(g)
        }
        return
      }
      if (name === 'block' || name === 'catch') {
        if (s.dCool > 0) return
        if (s.sub === 'neutral') {
          s.dCool = 0.8 // pressed too early
          g.pop('TOO EARLY', PX, 52, '#ff8fab')
          return
        }
        if (s.sub !== 'tele') return
        if (name === 'block') {
          g.pop('BLOCKED', PX, 52, '#7CFC8A')
          s.pPose = 'block'
          s.oPose = 'idle'
          recover(0.6)
        } else if (s.kind === 'kick' && s.timer < s.tele * 0.6) {
          g.pop('CAUGHT IT', PX, 52, '#7CFC8A')
          s.sub = 'holdYou'
          s.holdT = HOLD
          s.pPose = 'catch'
          s.oPose = 'kick'
        } else {
          g.pop(s.kind === 'kick' ? 'TOO EARLY' : 'CANT CATCH', PX, 52, '#ff8fab')
          cpuHits(g)
        }
        return
      }
      if (name === 'resist' && s.sub === 'holdCpu') {
        if (s.rCool > 0) return
        if (s.tdTele > 0) {
          g.pop('RESISTED', PX, 52, '#7CFC8A')
          s.pPose = 'idle'
          s.oPose = 'idle'
          recover(0.6)
        } else {
          s.rCool = 0.8
          g.pop('TOO EARLY', PX, 52, '#ff8fab')
        }
      }
    },
    update(g, dt) {
      s.t += dt
      s.pCool = Math.max(0, s.pCool - dt)
      s.dCool = Math.max(0, s.dCool - dt)
      s.rCool = Math.max(0, s.rCool - dt)
      s.pFlash = Math.max(0, s.pFlash - dt)
      s.oFlash = Math.max(0, s.oFlash - dt)
      s.lunge = Math.max(0, s.lunge - dt)
      if (s.sub === 'pAtk' || s.sub === 'recover') s.cpuWait -= dt // no hiding behind spam
      if (s.sub === 'neutral') {
        s.cpuWait -= dt
        if (s.cpuWait <= 0) {
          s.cpuWait = gap()
          s.kind = Math.random() < 0.45 ? 'kick' : 'punch'
          s.tele = Math.max(0.5, 1.0 - 0.05 * s.round)
          s.timer = s.tele
          s.sub = 'tele'
          s.oPose = s.kind === 'kick' ? 'windkick' : 'windpunch'
          s.pPose = 'idle'
        }
      } else if (s.sub === 'tele') {
        s.timer -= dt
        if (s.timer <= 0) cpuHits(g)
      } else if (s.sub === 'pAtk') {
        s.timer -= dt
        if (s.timer <= 0) {
          if (s.out === 'hit') {
            const pts = s.atk === 'kick' ? 2 : 1
            award(g, 'me', pts, `${s.atk.toUpperCase()}! +${pts}`)
            s.oPose = 'hit'
            s.oFlash = 0.3
            recover(0.5)
          } else if (s.out === 'blocked') {
            g.pop('BLOCKED', OX, 52, '#ff8fab')
            s.oPose = 'block'
            recover(0.5)
          } else {
            g.pop('CAUGHT!', PX, 52, '#ff4d6d')
            s.sub = 'holdCpu'
            s.holdT = HOLD
            s.tdWait = rnd(0.8, 6)
            s.tdTele = 0
            s.rCool = 0
            s.oPose = 'catch'
            s.pPose = 'kick'
          }
          checkEnd(g)
        }
      } else if (s.sub === 'holdYou') {
        s.holdT -= dt
        if (s.holdT <= 0) {
          g.pop('LET GO', PX, 52, '#ffd23f')
          s.pPose = 'idle'
          s.oPose = 'idle'
          recover(0.5)
        }
      } else if (s.sub === 'holdCpu') {
        s.holdT -= dt
        if (s.tdTele > 0) {
          s.tdTele -= dt
          if (s.tdTele <= 0) {
            award(g, 'cpu', 3, 'TAKEDOWN -3')
            s.pPose = 'down'
            s.oPose = 'idle'
            s.sub = 'down'
            s.timer = 1.1
            checkEnd(g)
          }
        } else {
          s.tdWait -= dt
          if (s.tdWait <= 0 && s.holdT > 0.7) s.tdTele = 0.6
          else if (s.holdT <= 0) {
            g.pop('THEY LET GO', OX, 52, '#7CFC8A')
            s.pPose = 'idle'
            s.oPose = 'idle'
            recover(0.5)
          }
        }
      } else if (s.sub === 'recover' || s.sub === 'down' || s.sub === 'pause') {
        s.timer -= dt
        if (s.timer <= 0) {
          s.sub = 'neutral'
          s.pPose = 'idle'
          s.oPose = 'idle'
          s.cpuWait = Math.max(s.cpuWait, 1.5)
        }
      }
    },
    draw(c, g) {
      // backdrop: white banner wall, red boards, then the blue mat
      px(c, 0, 0, W, 66, '#ecebe8')
      px(c, 118, 0, 2, 66, 'rgba(0,0,0,0.08)')
      px(c, 0, 66, W, 22, '#c4262e')
      px(c, 0, 66, W, 2, 'rgba(255,255,255,0.25)')
      px(c, 84, 8, 72, 14, '#1f3f8f')
      px(c, 84, 8, 72, 1, '#ffd23f')
      px(c, 84, 21, 72, 1, '#ffd23f')
      txt(c, 'SILAT', 120, 11, '#ffffff', { align: 'center', size: 8, shadow: '#0e2358' })
      px(c, 0, 88, W, H - 88, '#2f6fd1')
      for (let x = 0; x < W; x += 30) px(c, x, 88, 1, H - 88, 'rgba(0,0,40,0.18)')
      for (let y = 104; y < H; y += 16) px(c, 0, y, W, 1, 'rgba(0,0,40,0.14)')
      // yellow mat patches in both top corners
      for (const x of [0, 208]) {
        px(c, x, 88, 32, 16, '#f2cf3c')
        px(c, x, 103, 32, 1, 'rgba(0,0,0,0.2)')
      }
      // the white fighting ring, seen from a low angle so it is a wide oval
      for (let a = 0; a < 360; a += 1) {
        const r = (a * Math.PI) / 180
        px(c, Math.round(120 + 112 * Math.cos(r)), Math.round(116 + 30 * Math.sin(r)), 2, 2, '#ffffff')
      }
      const lx = s.lunge > 0 ? 12 * Math.sin((s.lunge / 0.35) * Math.PI) : 0
      fighter(c, OX, FLOOR, { dir: -1, pose: s.oPose, suit: '#1a1a1a', vest: VEST_RED, skin: '#d8a273', hair: '#222', hurt: s.oFlash > 0 })
      fighter(c, PX + lx, FLOOR, { dir: 1, pose: s.pPose, suit: '#1a1a1a', vest: VEST_BLUE, skin: SKIN, hair: '#17120f', hurt: s.pFlash > 0 })
      // prompts
      const bar = (x, u, col) => {
        px(c, x - 20, 36, 40, 6, '#1b1b1b')
        px(c, x - 19, 37, Math.round(38 * clamp(u, 0, 1)), 4, col)
      }
      if (s.sub === 'tele') {
        txt(c, s.kind === 'kick' ? 'KICK!' : 'PUNCH!', OX, 24, '#ff4d6d', { align: 'center', size: 9 })
        bar(OX, s.timer / s.tele, s.timer / s.tele > 0.5 ? '#ffd23f' : '#ff4d6d')
      } else if (s.sub === 'holdYou') {
        txt(c, 'TAKEDOWN?', PX, 24, '#7CFC8A', { align: 'center', size: 9 })
        bar(PX, s.holdT / HOLD, '#7CFC8A')
      } else if (s.sub === 'holdCpu') {
        const go = s.tdTele > 0
        txt(c, go ? 'RESIST NOW!' : 'HELD...', PX, 24, go ? '#ff4d6d' : '#ffd23f', { align: 'center', size: 9 })
        bar(PX, s.holdT / HOLD, go ? '#ff4d6d' : '#ffd23f')
      }
      // score
      txt(c, `YOU ${s.me}`, 6, 4, '#fff')
      txt(c, `CPU ${s.cpu}`, 234, 4, '#fff', { align: 'right' })
      txt(c, `ROUND ${s.round}`, 120, 24, 'rgba(20,20,50,0.75)', { align: 'center', size: 6, shadow: null })
      void g
    },
  }
  function award(g, who, pts, label) {
    if (who === 'me') {
      s.me += pts
      g.score += pts
      g.pop(label, OX, 52, '#7CFC8A')
    } else {
      s.cpu += pts
      g.pop(label, PX, 52, '#ff4d6d')
    }
  }
  function recover(t) {
    s.sub = 'recover'
    s.timer = t
  }
  function cpuHits(g) {
    const pts = s.kind === 'kick' ? 2 : 1
    award(g, 'cpu', pts, `HIT -${pts}`)
    s.pPose = 'hit'
    s.pFlash = 0.3
    s.oPose = s.kind
    recover(0.6)
    checkEnd(g)
  }
  function checkEnd(g) {
    if (s.me >= WIN) {
      g.score += 25
      g.pop(`ROUND ${s.round} WON +25`, 120, 60, '#ffd23f')
      s.round++
      s.me = 0
      s.cpu = 0
      s.sub = 'pause'
      s.timer = 1.8
    } else if (s.cpu >= WIN) {
      g.finish(`ROUND ${s.round}, ${g.score} PTS`)
    }
  }
  return makeGame('silat', impl)
}
