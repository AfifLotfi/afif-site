import { useEffect, useRef } from 'react'
import { CAT_WALK_A, CAT_WALK_B, CAT_IDLE, CAT_SLEEP, OWL_PERCH, OWL_FLY_A, OWL_FLY_B, catPal, owlPal, sprite, REDUCE } from './sprites'

// A small black cat that wanders along the bottom edge of the screen and naps, and a brown owl
// that now and then flies over and perches on a heading or a card. Both are quiet by default.
// Press the cat for a rain of cats, press the owl for night mode (see Eggs.jsx).

const rand = (a, b) => a + Math.random() * (b - a)
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export default function Pets() {
  const catWrap = useRef(null)
  const catImg = useRef(null)
  const owlWrap = useRef(null)
  const owlImg = useRef(null)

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

    // ---- cat ----
    const c = { x: 40, dir: 1, mode: 'walk', t: 0, until: rand(3, 6), step: 0 }
    const setCat = (s) => {
      if (ci.dataset.k !== s.url.slice(-24)) {
        ci.src = s.url
        ci.dataset.k = s.url.slice(-24)
      }
    }
    // ---- owl ----
    const o = { mode: 'wait', t: 0, until: rand(5, 9), x: -100, y: -100, sx: 0, sy: 0, ex: 0, ey: 0, dur: 2.4, target: null, fx: 0.5, flap: 0, frame: 0 }

    if (still) {
      setCat(cat.sleep)
      cw.style.transform = 'translateX(14px)'
      cw.classList.add('sleeping')
      setCat(cat.sleep)
      oi.src = owl.perch.url
      ow.style.transform = `translate(${window.innerWidth - 40}px, ${window.innerHeight - 6}px)`
      return
    }

    setCat(cat.walkA)
    oi.src = owl.perch.url
    ow.style.visibility = 'hidden'

    const pickTarget = () => {
      const els = [...document.querySelectorAll('main h2, main .card')]
      const ok = els
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 100 && r.top > 70 && r.top < window.innerHeight - 100)
      if (!ok.length) return null
      return ok[Math.floor(Math.random() * ok.length)].el
    }
    const perchSpot = () => {
      if (!o.target || !o.target.isConnected) return null
      const r = o.target.getBoundingClientRect()
      if (r.top < 60 || r.top > window.innerHeight - 50) return null
      const W = window.innerWidth
      const half = owl.perch.w / 2
      return { x: Math.min(W - half - 6, Math.max(half + 6, r.left + r.width * o.fx)), y: r.top + 3 }
    }
    const place = (x, y) => {
      ow.style.transform = `translate(${x}px, ${y}px)`
    }

    let last = performance.now()
    let raf = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const W = window.innerWidth

      // cat
      c.t += dt
      if (c.mode === 'walk') {
        c.x += c.dir * 26 * dt
        const maxX = W - cat.walkA.w - 10
        if (c.x < 10) {
          c.x = 10
          c.dir = 1
        } else if (c.x > maxX) {
          c.x = maxX
          c.dir = -1
        }
        c.step += dt
        setCat(Math.floor(c.step / 0.22) % 2 ? cat.walkB : cat.walkA)
        if (c.t > c.until) {
          c.t = 0
          if (Math.random() < 0.45) {
            c.mode = 'sleep'
            c.until = rand(14, 28)
            setCat(cat.sleep)
            cw.classList.add('sleeping')
          } else {
            c.mode = 'sit'
            c.until = rand(2, 5)
            setCat(cat.idle)
          }
        }
      } else if (c.t > c.until) {
        c.t = 0
        c.mode = 'walk'
        c.until = rand(4, 9)
        if (Math.random() < 0.5) c.dir *= -1
        cw.classList.remove('sleeping')
      }
      cw.style.transform = `translateX(${c.x}px)`
      ci.style.transform = c.dir < 0 ? 'scaleX(-1)' : ''

      // owl
      o.t += dt
      if (o.mode === 'wait') {
        if (o.t > o.until) {
          const target = document.hidden ? null : pickTarget()
          if (!target) {
            o.t = 0
            o.until = rand(4, 8)
          } else {
            o.target = target
            o.fx = rand(0.2, 0.8)
            const left = Math.random() < 0.5
            o.sx = left ? -60 : W + 60
            o.sy = rand(window.innerHeight * 0.1, window.innerHeight * 0.4)
            o.mode = 'fly'
            o.t = 0
            o.dur = rand(2.2, 3.2)
            ow.style.visibility = 'visible'
          }
        }
      } else if (o.mode === 'fly') {
        const spot = perchSpot()
        if (!spot) {
          o.mode = 'leave'
          o.t = 0
          o.sx = o.x
          o.sy = o.y
          o.ex = o.x < W / 2 ? -80 : W + 80
          o.ey = o.y - 120
          o.dur = 1.6
        } else {
          const p = Math.min(1, o.t / o.dur)
          const e = ease(p)
          const cx = (o.sx + spot.x) / 2
          const cy = Math.min(o.sy, spot.y) - 90
          o.x = (1 - e) * (1 - e) * o.sx + 2 * (1 - e) * e * cx + e * e * spot.x
          o.y = (1 - e) * (1 - e) * o.sy + 2 * (1 - e) * e * cy + e * e * spot.y
          o.flap += dt
          oi.src = (Math.floor(o.flap / 0.14) % 2 ? owl.flyB : owl.flyA).url
          place(o.x, o.y)
          if (p >= 1) {
            o.mode = 'perch'
            o.t = 0
            o.until = rand(7, 14)
            oi.src = owl.perch.url
          }
        }
      } else if (o.mode === 'perch') {
        const spot = perchSpot()
        if (!spot || o.t > o.until) {
          o.mode = 'leave'
          o.t = 0
          o.sx = o.x
          o.sy = o.y
          o.ex = o.x < W / 2 ? -80 : W + 80
          o.ey = o.y - 140
          o.dur = 1.8
        } else {
          o.x = spot.x
          o.y = spot.y
          place(o.x, o.y)
        }
      } else if (o.mode === 'leave') {
        const p = Math.min(1, o.t / o.dur)
        const e = ease(p)
        o.x = o.sx + (o.ex - o.sx) * e
        o.y = o.sy + (o.ey - o.sy) * e - Math.sin(p * Math.PI) * 30
        o.flap += dt
        oi.src = (Math.floor(o.flap / 0.14) % 2 ? owl.flyB : owl.flyA).url
        place(o.x, o.y)
        if (p >= 1) {
          o.mode = 'wait'
          o.t = 0
          o.until = rand(18, 40)
          ow.style.visibility = 'hidden'
        }
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const rain = () => window.dispatchEvent(new Event('cat-rain'))
  const night = () => window.dispatchEvent(new Event('owl-night'))

  return (
    <div className="pets" aria-hidden="true">
      <div className="pet-cat" ref={catWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={rain}>
          <img ref={catImg} alt="" draggable="false" />
          <span className="zzz">z</span>
        </button>
      </div>
      <div className="pet-owl" ref={owlWrap}>
        <button className="pet-btn" tabIndex={-1} onClick={night}>
          <img ref={owlImg} alt="" draggable="false" />
        </button>
      </div>
    </div>
  )
}
