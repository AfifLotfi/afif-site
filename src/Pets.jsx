import { useEffect, useRef } from 'react'
import { CAT_WALK_A, CAT_WALK_B, CAT_IDLE, CAT_SLEEP, OWL_PERCH, OWL_FLY_A, OWL_FLY_B, catPal, owlPal, sprite, REDUCE } from './sprites'

// A small black cat and a brown owl that live on the page.
//  * The cat sleeps on the top edge of a card or heading (somewhere you may have to scroll to find),
//    and now and then wakes up, walks along it, jumps to a nearby ledge, or climbs the screen borders.
//  * The owl now and then flies in and perches on a heading or card.
// Press the cat for a rain of cats. Press the owl for night mode, where it hides and you have to find it
// with a lantern (see Eggs.jsx). Add ?petspeed=8 to the address to fast forward them while testing.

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

export default function Pets() {
  const catWrap = useRef(null)
  const catImg = useRef(null)
  const owlWrap = useRef(null)
  const owlImg = useRef(null)
  const owlState = useRef(null)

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
    const o = { mode: 'wait', t: 0, until: rand(5, 9), x: -100, y: -100, sx: 0, sy: 0, ex: 0, ey: 0, dur: 2.4, target: null, fx: 0.5, flap: 0, hide: false, night: false, last: null, found: () => {} }
    owlState.current = o
    const ptr = { x: W() / 2, y: H() / 2 }

    const visibleEls = () =>
      [...document.querySelectorAll('main h2, main .card')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 100 && r.top > 70 && r.top < H() - 100)
    const perchSpot = () => {
      if (o.target?.isConnected) {
        const r = o.target.getBoundingClientRect()
        if (r.top > 60 && r.top < H() - 50) {
          const half = owl.perch.w / 2
          o.last = { x: Math.min(W() - half - 6, Math.max(half + 6, r.left + r.width * o.fx)), y: r.top + 3 }
          return o.last
        }
      }
      return o.hide || o.mode === 'hide' ? o.last : null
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

    // night mode: the owl hides somewhere you are not looking
    const startHide = () => {
      o.night = true
      const far = visibleEls().filter(({ r }) => Math.hypot(r.left + r.width / 2 - ptr.x, r.top - ptr.y) > 260)
      const list = far.length ? far : visibleEls()
      if (o.mode === 'wait') {
        o.sx = Math.random() < 0.5 ? -60 : W() + 60
        o.sy = rand(H() * 0.1, H() * 0.4)
        ow.style.visibility = 'visible'
      } else {
        o.sx = o.x
        o.sy = o.y
      }
      if (list.length) {
        o.target = pick(list).el
        o.fx = rand(0.15, 0.85)
        o.last = null
      } else {
        o.target = null
        o.last = { x: rand(60, W() - 60), y: rand(120, H() - 60) }
      }
      o.hide = true
      o.mode = 'fly'
      o.t = 0
      o.dur = 1.0
    }
    const endNight = () => {
      o.night = false
      o.hide = false
      if (o.mode === 'hide') leave(1.4)
    }
    o.found = () => {
      if (o.mode !== 'hide') return
      o.mode = 'dance'
      o.t = 0
      window.dispatchEvent(new Event('owl-found'))
    }
    const onMove = (e) => {
      ptr.x = e.clientX
      ptr.y = e.clientY
      if (o.mode === 'hide' && Math.hypot(ptr.x - o.x, ptr.y - (o.y - owl.perch.h / 2)) < 80) o.found()
    }

    const stepOwl = (dt) => {
      const w = W()
      o.t += dt
      if (o.mode === 'wait') {
        if (!o.night && o.t > o.until) {
          const list = document.hidden ? [] : visibleEls()
          if (!list.length) {
            o.t = 0
            o.until = rand(4, 8)
          } else {
            o.target = pick(list).el
            o.fx = rand(0.2, 0.8)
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
            if (o.hide) {
              o.mode = 'hide'
              o.hide = false
            } else {
              o.mode = 'perch'
              o.until = rand(7, 14)
            }
          }
        }
      } else if (o.mode === 'perch') {
        const spot = perchSpot()
        if (!spot || o.t > o.until) leave(1.8)
        else {
          o.x = spot.x
          o.y = spot.y
          place(o.x, o.y)
        }
      } else if (o.mode === 'hide') {
        const spot = perchSpot()
        if (spot) {
          o.x = spot.x
          o.y = spot.y
          place(o.x, o.y)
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
          o.until = rand(18, 40)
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
      if (!still) stepOwl(dt)
    }
    raf = requestAnimationFrame(loop)

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onMove)
    if (!still) {
      window.addEventListener('night-start', startHide)
      window.addEventListener('night-end', endNight)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('night-start', startHide)
      window.removeEventListener('night-end', endNight)
    }
  }, [])

  const rain = () => window.dispatchEvent(new Event('cat-rain'))
  const owlClick = () => {
    if (owlState.current?.mode === 'hide') owlState.current.found()
    else window.dispatchEvent(new Event('owl-night'))
  }

  return (
    <div className="pets" aria-hidden="true">
      <div className="pet-cat" ref={catWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={rain}>
          <img ref={catImg} alt="" draggable="false" />
          <span className="zzz">z</span>
        </button>
      </div>
      <div className="pet-owl" ref={owlWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={owlClick}>
          <img ref={owlImg} alt="" draggable="false" />
        </button>
      </div>
    </div>
  )
}
