import { useCallback, useEffect, useRef, useState } from 'react'
import { CAT_FRONT, catPal, sprite, REDUCE } from './sprites'

// Easter eggs that live on the whole page.
//  * press the little cat (or type "meow") and it rains cats you can click to catch
//  * press the owl (or type "hoot") and the lights go out for 10 seconds. The owl hides and you find it with a lantern
// The cat and the owl themselves live in Pets.jsx and just fire the events below.

const GREYS = [
  ['#3d3d42', '#26262a'],
  ['#6b6f7a', '#4a4d57'],
  ['#26262a', '#15151a'],
  ['#8a8f9c', '#5d616d'],
]

function Rain({ onDone }) {
  const ref = useRef(null)
  // keep the latest callback without restarting the rain whenever the page re-renders
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let W = (canvas.width = window.innerWidth)
    let H = (canvas.height = window.innerHeight)
    const onResize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const scale = W < 600 ? 2 : 3
    const arts = GREYS.map(([body, shade]) => sprite(CAT_FRONT, catPal(body, shade), scale).canvas)
    const TOTAL = 60
    const sprites = []
    const pops = []
    let caught = 0
    let spawned = 0
    let t = 0
    let last = performance.now()
    let raf = 0
    let done = false

    const finish = () => {
      if (done) return
      done = true
      cancelAnimationFrame(raf)
      doneRef.current(caught)
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      while (spawned < TOTAL && t > spawned * 0.05) {
        const img = arts[Math.floor(Math.random() * arts.length)]
        sprites.push({
          img,
          x: Math.random() * (W - img.width),
          y: -img.height - Math.random() * 40,
          vy: 40 + Math.random() * 60,
          phase: Math.random() * 6,
          floor: H - img.height - Math.random() * 36,
          rest: false,
        })
        spawned++
      }
      const fade = t > 8 ? Math.max(0, 1 - (t - 8) / 1.5) : 1
      ctx.clearRect(0, 0, W, H)
      ctx.imageSmoothingEnabled = false
      ctx.globalAlpha = fade
      for (const s of sprites) {
        if (!s.rest) {
          s.vy += 260 * dt
          s.y += s.vy * dt
          s.x += Math.sin(t * 2 + s.phase) * 22 * dt
          if (s.y >= s.floor) {
            s.y = s.floor
            if (s.vy > 140) s.vy = -s.vy * 0.3
            else s.rest = true
          }
        }
        ctx.drawImage(s.img, Math.round(s.x), Math.round(s.y))
      }
      ctx.globalAlpha = 1
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]
        p.t += dt
        if (p.t > 0.8) {
          pops.splice(i, 1)
          continue
        }
        ctx.font = 'bold 16px "Courier New", monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#000'
        ctx.fillText('mew!', p.x + 1, p.y - p.t * 30 + 1)
        ctx.fillStyle = '#ff8fab'
        ctx.fillText('mew!', p.x, p.y - p.t * 30)
      }
      if (t > 9.5) finish()
    }
    raf = requestAnimationFrame(loop)

    const hit = (e) => {
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      for (let i = sprites.length - 1; i >= 0; i--) {
        const s = sprites[i]
        if (x >= s.x && x <= s.x + s.img.width && y >= s.y && y <= s.y + s.img.height) {
          sprites.splice(i, 1)
          caught++
          pops.push({ x, y, t: 0 })
          return
        }
      }
    }
    canvas.addEventListener('pointerdown', hit)
    const onKey = (e) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)

    return () => {
      done = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
      canvas.removeEventListener('pointerdown', hit)
    }
  }, [])

  return <canvas ref={ref} className="rain" aria-hidden="true" />
}

// lights out, with a lantern that follows the pointer
function Night({ onDone }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const set = (x, y) => {
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
    }
    set(window.innerWidth / 2, window.innerHeight / 2)
    const move = (e) => set(e.clientX, e.clientY)
    const key = (e) => e.key === 'Escape' && onDone('esc')
    window.addEventListener('pointermove', move)
    window.addEventListener('keydown', key)
    const fade = requestAnimationFrame(() => el.classList.add('on'))
    const end = setTimeout(() => onDone('timeout'), 10000)
    return () => {
      cancelAnimationFrame(fade)
      clearTimeout(end)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', key)
    }
  }, [onDone])
  return <div ref={ref} className="night" aria-hidden="true" />
}

const WORDS = { meow: 'rain', hoot: 'night' }

export default function Eggs() {
  const [raining, setRaining] = useState(false)
  const [night, setNight] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef(0)

  const say = useCallback((msg) => {
    setToast(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3200)
  }, [])

  const startRain = useCallback(() => {
    if (REDUCE()) {
      say('meow! Motion is turned off, so no rain this time.')
      return
    }
    setRaining(true)
  }, [say])

  const nightRef = useRef(false)
  const startNight = useCallback(() => {
    if (nightRef.current) return
    nightRef.current = true
    setNight(true)
    say('hoot! The owl is hiding. Find it in 10 seconds, move your cursor or finger to light the way.')
    window.dispatchEvent(new Event('night-start'))
  }, [say])

  const stopNight = useCallback(
    (why) => {
      if (!nightRef.current) return
      nightRef.current = false
      setNight(false)
      window.dispatchEvent(new Event('night-end'))
      if (why === 'found') say('You found the owl!')
      else if (why === 'timeout') say('The owl got away. Press it again to retry.')
    },
    [say],
  )

  useEffect(() => {
    let buf = ''
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
      const el = e.target
      if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      buf = (buf + e.key.toLowerCase()).slice(-8)
      for (const [word, what] of Object.entries(WORDS)) {
        if (!buf.endsWith(word)) continue
        buf = ''
        if (what === 'rain') startRain()
        else startNight()
        return
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('cat-rain', startRain)
    window.addEventListener('owl-night', startNight)
    const found = () => stopNight('found')
    window.addEventListener('owl-found', found)
    return () => {
      window.removeEventListener('owl-found', found)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('cat-rain', startRain)
      window.removeEventListener('owl-night', startNight)
      clearTimeout(timer.current)
    }
  }, [startRain, startNight, stopNight])

  const done = (caught) => {
    setRaining(false)
    if (caught > 0) say(`You caught ${caught} cat${caught === 1 ? '' : 's'}.`)
  }

  return (
    <>
      {raining && <Rain onDone={done} />}
      {raining && (
        <button className="rain-stop" onClick={() => setRaining(false)}>
          stop
        </button>
      )}
      {night && <Night onDone={stopNight} />}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  )
}
