import { useEffect, useRef } from 'react'
import { CAT_WALK_A, CAT_WALK_B, CAT_IDLE, CAT_SLEEP, OWL_PERCH, OWL_FLY_A, OWL_FLY_B, catPal, owlPal, sprite, REDUCE } from './sprites'

// A small black cat and a brown owl that live on the page.
//  * The cat sleeps on the top edge of a card or heading (somewhere you may have to scroll to find),
//    and now and then wakes up, walks along it, jumps to a nearby ledge, or climbs the screen borders.
//  * The owl now and then flies in and perches on a heading or card, but only on the other tabs (not Home).
//    Sometimes it lands next to the cat, and they have a little moment.
// Press the cat for a rain of cats. Press the owl and it dances, then flies away. It stays away for a good while
// after that. Add ?petspeed=8 to the address to fast forward them while testing.

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const LEDGES = 'main h2, main .card'
const SPEED = Number(new URLSearchParams(window.location.search).get('petspeed')) || 1

function setImg(img, s) {
  if (img._s !== s) {
    img._s = s
    img.src = s.url
  }
}

export default function Pets({ owlOk }) {
  const catWrap = useRef(null)
  const catImg = useRef(null)
  const owlWrap = useRef(null)
  const owlImg = useRef(null)
  const owlState = useRef(null)
  const heartRef = useRef(null)
  const owlOkRef = useRef(owlOk)
  const catState = useRef(null)
  useEffect(() => {
    owlOkRef.current = owlOk
  }, [owlOk])

  useEffect(() => {
    const still = REDUCE()
    const cs = 2
    const os = window.innerWidth < 700 ? 2 : 3
    const cat = {
      walkA: sprite(CAT_WALK_A, catPal(), cs),
      walkB: sprite(CAT_WALK_B, catPal(), cs),
      idle: sprite(CAT_IDLE, catPal(), cs),
      sleep: sprite(CAT_SLEEP, catPal(), cs),
    }
    const owl = {
      perch: sprite(OWL_PERCH, owlPal, os),
      flyA: sprite(OWL_FLY_A, owlPal, os),
      flyB: sprite(OWL_FLY_B, owlPal, os),
    }
    const ci = catImg.current
    const oi = owlImg.current
    const cw = catWrap.current
    const ow = owlWrap.current
    const heart = heartRef.current
    const W = () => window.innerWidth
    const H = () => window.innerHeight
    const ledgeEls = () => [...document.querySelectorAll(LEDGES)].filter((el) => el.getBoundingClientRect().width > 90)
    const topOf = (el) => el.getBoundingClientRect().top + 2
    const clampX = (el, x) => {
      const r = el.getBoundingClientRect()
      return Math.min(r.right - 22, Math.max(r.left + 22, x))
    }

    // =================== cat ===================
    // surf: 'ledge' (top edge of an element), 'floor' (bottom of the screen), 'wallL' / 'wallR' (screen borders), 'air'
    const c = { surf: 'floor', el: null, x: W() - 60, y: 0, dir: 1, up: true, mode: 'sleep', t: 0, until: rand(25, 60), step: 0, walkTo: 0, after: '', climbTo: 0, jump: null }
    {
      const all = ledgeEls()
      const below = all.filter((el) => el.getBoundingClientRect().top > H() * 0.9)
      const pool = below.length ? below : all
      if (pool.length) {
        c.el = pick(pool)
        c.surf = 'ledge'
        const r = c.el.getBoundingClientRect()
        c.x = r.left + 22 + Math.random() * Math.max(1, r.width - 44)
      }
    }
    if (still) c.until = Infinity
    catState.current = c

    const feet = () => {
      if (c.surf === 'ledge') {
        if (c.el?.isConnected) return { x: clampX(c.el, c.x), y: topOf(c.el) }
        // the ledge disappeared (a filter changed the shop, say), so drop to the floor
        c.surf = 'floor'
        c.el = null
        c.mode = 'sit'
        c.t = 0
        c.until = 1
      }
      if (c.surf === 'floor') return { x: c.x, y: H() }
      if (c.surf === 'wallL') return { x: 0, y: c.y }
      return { x: W(), y: c.y }
    }
    const near = (px, py, reach, visible) =>
      ledgeEls()
        .filter((el) => el !== c.el)
        .map((el) => {
          const r = el.getBoundingClientRect()
          const x = Math.min(r.right - 22, Math.max(r.left + 22, px))
          return { el, x, y: r.top + 2, d: Math.hypot(x - px, r.top + 2 - py) }
        })
        .filter((o) => o.d <= reach && (!visible || (o.y > 30 && o.y < H() - 30)))
    const destPoint = (d) => {
      if (d.surf === 'ledge') return d.el.isConnected ? { x: clampX(d.el, d.x), y: topOf(d.el) } : { x: d.x, y: H() }
      if (d.surf === 'floor') return { x: d.x, y: H() }
      return { x: d.surf === 'wallL' ? 14 : W() - 14, y: d.y }
    }
    const startJump = (f, d) => {
      const p = destPoint(d)
      const dist = Math.hypot(p.x - f.x, p.y - f.y)
      c.jump = { x0: f.x, y0: f.y, d, t: 0, dur: Math.min(1.1, 0.45 + dist / 800), lift: 28 + dist * 0.14 }
      c.mode = 'jump'
      c.dir = p.x >= f.x ? 1 : -1
      c.surf = 'air'
      c.el = null
    }
    const sleep = () => {
      c.mode = 'sleep'
      c.t = 0
      c.until = still ? Infinity : rand(25, 70)
    }
    const walkOn = () => {
      c.mode = 'walk'
      c.t = 0
      const r = c.el.getBoundingClientRect()
      c.walkTo = r.left + 22 + Math.random() * Math.max(1, r.width - 44)
      c.after = 'decide'
    }
    // choose where to jump from a ledge
    const decideJump = () => {
      const f = feet()
      const onScreen = f.y > 10 && f.y < H() - 10
      const opts = []
      for (const o of near(f.x, f.y, 460, onScreen).slice(0, 6)) opts.push({ w: 3, d: { surf: 'ledge', el: o.el, x: o.x } })
      if (onScreen) {
        const left = f.x < W() / 2
        if (Math.abs(f.x - (left ? 0 : W())) < 420) opts.push({ w: 2, d: { surf: left ? 'wallL' : 'wallR', y: Math.min(H() - 70, Math.max(70, f.y - 30)) } })
        opts.push({ w: 1, d: { surf: 'floor', x: Math.min(W() - 30, Math.max(30, f.x + rand(-80, 80))) } })
      }
      if (!opts.length) return false
      let r = Math.random() * opts.reduce((n, o) => n + o.w, 0)
      const chosen = opts.find((o) => (r -= o.w) <= 0) ?? opts[0]
      startJump(f, chosen.d)
      return true
    }
    const wallNext = () => {
      const f = feet()
      const wx = c.surf === 'wallL' ? 14 : W() - 14
      const cands = near(wx, f.y, 420, true)
      if (cands.length && Math.random() < 0.85) {
        const o = pick(cands)
        startJump(f, { surf: 'ledge', el: o.el, x: o.x })
        return
      }
      c.mode = 'climb'
      if (Math.random() < 0.4) {
        c.climbTo = H() - 22
        c.up = false
        c.after = 'floor'
      } else {
        c.climbTo = rand(H() * 0.2, H() * 0.8)
        c.up = c.climbTo < c.y
        c.after = ''
      }
    }
    const land = (d) => {
      c.surf = d.surf
      c.el = d.el ?? null
      c.mode = 'sit'
      c.t = 0
      if (d.surf === 'ledge') {
        c.x = clampX(d.el, d.x)
        c.until = rand(1, 3)
      } else if (d.surf === 'floor') {
        c.x = d.x
        c.until = rand(0.5, 1.5)
      } else {
        c.y = d.y
        c.until = rand(0.6, 1.4)
      }
    }
    const stepCat = (dt) => {
      c.t += dt
      c.step += dt
      if (c.mode === 'sleep') {
        if (c.t > c.until && c.surf === 'ledge') walkOn()
      } else if (c.mode === 'sit') {
        if (c.t > c.until) {
          if (c.surf === 'ledge') {
            if (Math.random() < 0.65) sleep()
            else walkOn()
          } else if (c.surf === 'floor') {
            c.mode = 'walk'
            c.walkTo = c.x < W() / 2 ? 22 : W() - 22
            c.after = 'wall'
          } else wallNext()
        }
      } else if (c.mode === 'walk') {
        const dir = Math.sign(c.walkTo - c.x) || 1
        c.dir = dir
        c.x += dir * 30 * dt
        if ((dir > 0 && c.x >= c.walkTo) || (dir < 0 && c.x <= c.walkTo)) {
          c.x = c.walkTo
          if (c.after === 'wall') {
            c.surf = c.walkTo < W() / 2 ? 'wallL' : 'wallR'
            c.y = H() - 22
            c.up = true
            c.mode = 'sit'
            c.t = 0
            c.until = 0.4
          } else if (c.after === 'friend') {
            c.mode = 'sit'
            c.t = 0
            c.until = 3.2
            c.dir = o.x >= c.x ? 1 : -1
            c.after = ''
          } else if (Math.random() < 0.35 || !decideJump()) sleep()
        }
      } else if (c.mode === 'climb') {
        const dir = Math.sign(c.climbTo - c.y) || 1
        c.up = dir < 0
        c.y += dir * 45 * dt
        if ((dir > 0 && c.y >= c.climbTo) || (dir < 0 && c.y <= c.climbTo)) {
          c.y = c.climbTo
          if (c.after === 'floor') {
            c.x = c.surf === 'wallL' ? 22 : W() - 22
            c.surf = 'floor'
            c.mode = 'sit'
            c.t = 0
            c.until = rand(0.8, 2)
          } else wallNext()
        }
      } else if (c.mode === 'jump') {
        c.jump.t += dt
        if (c.jump.t >= c.jump.dur) land(c.jump.d)
      }
    }
    const drawCat = () => {
      const f = c.mode === 'jump' ? null : feet()
      let s = cat.walkA
      if (c.mode === 'sleep') s = cat.sleep
      else if (c.mode === 'sit') s = cat.idle
      else if (c.mode === 'jump') s = cat.walkB
      else s = Math.floor(c.step / 0.22) % 2 ? cat.walkB : cat.walkA
      setImg(ci, s)
      let cx
      let cy
      let tf = c.dir < 0 ? 'scaleX(-1)' : ''
      if (c.mode === 'jump') {
        const j = c.jump
        const p = destPoint(j.d)
        const u = Math.min(1, j.t / j.dur)
        cx = j.x0 + (p.x - j.x0) * u
        cy = j.y0 + (p.y - j.y0) * u - 4 * j.lift * u * (1 - u) - s.h / 2
      } else if (c.surf === 'wallR') {
        cx = W() - s.h / 2
        cy = c.y
        tf = c.up ? 'rotate(-90deg)' : 'rotate(90deg) scaleY(-1)'
      } else if (c.surf === 'wallL') {
        cx = s.h / 2
        cy = c.y
        tf = c.up ? 'rotate(90deg) scaleX(-1)' : 'rotate(90deg)'
      } else {
        cx = f.x
        cy = f.y - s.h / 2
      }
      cw.style.transform = `translate(${cx}px, ${cy}px)`
      ci.style.transform = tf
      cw.classList.toggle('sleeping', c.mode === 'sleep')
    }

    // =================== owl ===================
    const o = { mode: 'wait', t: 0, until: rand(25, 45), x: -100, y: -100, sx: 0, sy: 0, ex: 0, ey: 0, dur: 2.4, target: null, fx: 0.5, flap: 0, last: null, pressed: false, met: false, hop: 0, heartT: -1, summoned: false, summon: false }
    owlState.current = o

    // the terminal's "owl" command: the only way the owl shows up on Home (or ahead of its timer elsewhere)
    const onSummon = () => {
      if (o.mode === 'wait') o.summon = true
    }
    window.addEventListener('owl-summon', onSummon)

    const visibleEls = (ignoreTerm) => {
      // while the terminal is open it covers the bottom of the screen, so keep the owl above it
      const bottom = H() - 100 - (!ignoreTerm && document.querySelector('.term') ? Math.min(H() * 0.48, 380) : 0)
      return [...document.querySelectorAll('main h2, main .card')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 100 && r.top > 70 && r.top < bottom)
    }
    const perchSpot = () => {
      if (o.target?.isConnected) {
        const r = o.target.getBoundingClientRect()
        if (r.top > 60 && r.top < H() - 50) {
          const half = owl.perch.w / 2
          o.last = { x: Math.min(W() - half - 6, Math.max(half + 6, r.left + r.width * o.fx)), y: r.top + 3 }
          return o.last
        }
      }
      return null
    }
    const place = (x, y) => {
      ow.style.transform = `translate(${x}px, ${y}px)`
    }
    const flyAnim = (dt) => {
      o.flap += dt
      setImg(oi, Math.floor(o.flap / 0.14) % 2 ? owl.flyB : owl.flyA)
    }
    const leave = (dur) => {
      o.mode = 'leave'
      o.t = 0
      o.sx = o.x
      o.sy = o.y
      o.ex = o.x < W() / 2 ? -80 : W() + 80
      o.ey = o.y - 130
      o.dur = dur
    }

    // pressed: dance on the spot, then fly away and stay away for a long while
    const press = () => {
      if (o.mode !== 'perch' && o.mode !== 'fly') return
      o.mode = 'dance'
      o.t = 0
      o.pressed = true
    }
    o.press = press

    // When the owl lands anywhere near the cat, the cat wakes up and comes over (walking if they share a
    // ledge, jumping if not). Once they are side by side the owl hops and a heart floats up.
    const meet = (dt) => {
      if (o.heartT >= 0) {
        o.heartT += dt
        const hx = (o.x + c.x) / 2
        const hy = o.y - owl.perch.h - 6 - o.heartT * 14
        heart.style.transform = `translate(${hx}px, ${hy}px)`
        heart.style.opacity = String(Math.max(0, 1 - Math.max(0, o.heartT - 1.6) / 0.8))
        if (o.heartT > 2.4) {
          o.heartT = -1
          heart.style.opacity = '0'
        }
      }
      if (o.mode !== 'perch' || o.met || o.hop > 0 || !o.target?.isConnected || c.mode === 'jump') return
      const sameLedge = c.surf === 'ledge' && c.el === o.target
      if (sameLedge && Math.abs(c.x - o.x) < 54) {
        o.met = true
        o.hop = 1.4
        o.heartT = 0
        o.until = Math.max(o.until, o.t + 5)
        c.mode = 'sit'
        c.t = 0
        c.until = 3.2
        c.dir = o.x >= c.x ? 1 : -1
        return
      }
      if (o.t < 1) return
      const side = Math.random() < 0.5 ? -1 : 1
      if (sameLedge) {
        if (c.mode === 'walk' && c.after === 'friend') return
        o.until = Math.max(o.until, o.t + 7)
        c.mode = 'walk'
        c.t = 0
        c.walkTo = o.x - Math.sign(o.x - c.x) * 30
        c.after = 'friend'
        return
      }
      const f = feet()
      if (Math.hypot(f.x - o.x, f.y - o.y) < 1600) {
        o.until = Math.max(o.until, o.t + 7)
        startJump(f, { surf: 'ledge', el: o.target, x: o.x + side * 34 })
      }
    }
    // pressing the cat: it wakes up, and so does the owl if it is around
    c.wake = () => {
      if (c.mode === 'sleep') {
        c.mode = 'sit'
        c.t = 0
        c.until = 1.5
      }
      o.press()
    }

    const stepOwl = (dt) => {
      const w = W()
      o.t += dt
      if (o.mode === 'wait') {
        if (o.summon || o.t > o.until) {
          let list = document.hidden || (!owlOkRef.current && !o.summon) ? [] : visibleEls()
          if (!list.length && o.summon && !document.hidden) list = visibleEls(true)
          if (!list.length) {
            o.t = 0
            o.until = o.summon ? 1 : rand(4, 8)
          } else {
            o.summoned = o.summon
            o.summon = false
            const pal = list.find(({ el }) => el === c.el && c.surf === 'ledge')
            if (pal && Math.random() < 0.55) {
              // land next to the cat
              o.target = pal.el
              const side = Math.random() < 0.5 ? -1 : 1
              o.fx = Math.min(0.9, Math.max(0.1, (c.x - pal.r.left + side * 40) / pal.r.width))
            } else {
              o.target = pick(list).el
              o.fx = rand(0.2, 0.8)
            }
            o.met = false
            o.sx = Math.random() < 0.5 ? -60 : w + 60
            o.sy = rand(H() * 0.1, H() * 0.4)
            o.mode = 'fly'
            o.t = 0
            o.dur = rand(2.2, 3.2)
            ow.style.visibility = 'visible'
          }
        }
      } else if (o.mode === 'fly') {
        const spot = perchSpot()
        if (!spot) {
          leave(1.6)
        } else {
          const p = Math.min(1, o.t / o.dur)
          const e = ease(p)
          const cx = (o.sx + spot.x) / 2
          const cy = Math.min(o.sy, spot.y) - 90
          o.x = (1 - e) * (1 - e) * o.sx + 2 * (1 - e) * e * cx + e * e * spot.x
          o.y = (1 - e) * (1 - e) * o.sy + 2 * (1 - e) * e * cy + e * e * spot.y
          flyAnim(dt)
          place(o.x, o.y)
          if (p >= 1) {
            o.t = 0
            setImg(oi, owl.perch)
            o.mode = 'perch'
            o.until = rand(9, 16)
          }
        }
      } else if (o.mode === 'perch') {
        const spot = perchSpot()
        if (!spot || (!owlOkRef.current && !o.summoned) || o.t > o.until) leave(1.8)
        else {
          o.x = spot.x
          o.y = spot.y
          let hopY = 0
          if (o.hop > 0) {
            o.hop -= dt
            hopY = Math.abs(Math.sin(o.hop * 9)) * 8
          }
          place(o.x, o.y - hopY)
        }
      } else if (o.mode === 'dance') {
        flyAnim(dt)
        place(o.x + Math.sin(o.t * 14) * 3, o.y - Math.abs(Math.sin(o.t * 8)) * 16)
        if (o.t > 1.8) leave(1.6)
      } else if (o.mode === 'leave') {
        const p = Math.min(1, o.t / o.dur)
        const e = ease(p)
        o.x = o.sx + (o.ex - o.sx) * e
        o.y = o.sy + (o.ey - o.sy) * e - Math.sin(p * Math.PI) * 30
        flyAnim(dt)
        place(o.x, o.y)
        if (p >= 1) {
          o.mode = 'wait'
          o.t = 0
          o.until = o.pressed ? rand(110, 170) : rand(45, 90)
          o.pressed = false
          // a summoned visit counts as the owl having left: Home stays owl-free, other tabs go back to their timer
          o.summoned = false
          ow.style.visibility = 'hidden'
        }
      }
    }

    setImg(ci, cat.sleep)
    setImg(oi, owl.perch)
    ow.style.visibility = 'hidden'

    let last = performance.now()
    let raf = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000) * SPEED
      last = now
      if (!still) stepCat(dt)
      drawCat()
      if (!still) {
        stepOwl(dt)
        meet(dt)
      }
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('owl-summon', onSummon)
    }
  }, [])

  const rain = () => {
    catState.current?.wake?.()
    window.dispatchEvent(new Event('cat-rain'))
  }
  const owlClick = () => owlState.current?.press?.()

  return (
    <div className="pets" aria-hidden="true">
      <div className="pet-cat" ref={catWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={rain}>
          <img ref={catImg} alt="" draggable="false" />
          <span className="zzz">z</span>
        </button>
      </div>
      <span className="pet-heart" ref={heartRef}>♥</span>
      <div className="pet-owl" ref={owlWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={owlClick}>
          <img ref={owlImg} alt="" draggable="false" />
        </button>
      </div>
    </div>
  )
}
