import { useEffect, useRef, useState } from 'react'

// Easter eggs that live on the whole page:
//  * a sleeping cat and a perched owl in the footer (click either) or typing "meow" / "hoot"
//    starts a rain of tiny pixel cats and owls you can click to catch
//  * typing "blue moon" flips the whole site to sky blue ("City mode"), and again to flip it back

const CAT = [
  '#.........#',
  '##.......##',
  '###########',
  '###########',
  '##e#####e##',
  '###########',
  '#####n#####',
  '###########',
  '.#########.',
  '..#######..',
]
const OWL = [
  '#.........#',
  '##.......##',
  '###########',
  '#www###www#',
  '#wew###wew#',
  '#www#o#www#',
  '###########',
  '#sss###sss#',
  '#ssss#ssss#',
  '.#########.',
  '..#######..',
]

const CAT_COLOURS = ['#f4a259', '#9aa0b4', '#3a3a4a', '#f1e3c8']
const OWL_COLOURS = ['#8d6e4f', '#b08968', '#6b705c']

const palCat = (body) => ({ '#': body, e: '#1b1b1b', n: '#ff8fab' })
const palOwl = (body) => ({ '#': body, w: '#fff7e6', e: '#1b1b1b', o: '#ff9f43', s: '#d9c3a0' })

function paint(rows, pal, scale) {
  const c = document.createElement('canvas')
  c.width = rows[0].length * scale
  c.height = rows.length * scale
  const x = c.getContext('2d')
  rows.forEach((r, j) =>
    [...r].forEach((ch, i) => {
      if (pal[ch]) {
        x.fillStyle = pal[ch]
        x.fillRect(i * scale, j * scale, scale, scale)
      }
    }),
  )
  return c
}

function PixelSvg({ rows, pal, scale = 3, label }) {
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      width={rows[0].length * scale}
      height={rows.length * scale}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      {rows.flatMap((r, j) =>
        [...r].map((ch, i) => (pal[ch] ? <rect key={`${i}-${j}`} x={i} y={j} width="1" height="1" fill={pal[ch]} /> : null)),
      )}
    </svg>
  )
}

const REDUCE = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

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

    const scale = W < 600 ? 3 : 4
    const arts = [
      ...CAT_COLOURS.map((c) => ({ kind: 'cat', img: paint(CAT, palCat(c), scale) })),
      ...OWL_COLOURS.map((c) => ({ kind: 'owl', img: paint(OWL, palOwl(c), scale) })),
    ]
    const TOTAL = 70
    const sprites = []
    const pops = []
    const caught = { cat: 0, owl: 0 }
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
      while (spawned < TOTAL && t > spawned * 0.04) {
        const a = arts[Math.floor(Math.random() * arts.length)]
        sprites.push({
          ...a,
          x: Math.random() * (W - a.img.width),
          y: -a.img.height - Math.random() * 40,
          vy: 40 + Math.random() * 60,
          phase: Math.random() * 6,
          floor: H - a.img.height - Math.random() * 36,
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
        ctx.fillText(p.text, p.x + 1, p.y - p.t * 30 + 1)
        ctx.fillStyle = '#ff8fab'
        ctx.fillText(p.text, p.x, p.y - p.t * 30)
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
          caught[s.kind]++
          pops.push({ x, y, t: 0, text: s.kind === 'cat' ? 'mew!' : 'hoot!' })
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

export function FooterCritters() {
  const go = () => window.dispatchEvent(new Event('critters'))
  return (
    <div className="critters">
      <button className="critter cat" onClick={go} aria-label="A sleeping cat. Click to wake it up.">
        <PixelSvg rows={CAT} pal={palCat('#f4a259')} scale={2} label="" />
        <span className="zzz" aria-hidden="true">z</span>
      </button>
      <button className="critter owl" onClick={go} aria-label="A perched owl. Click to say hello.">
        <PixelSvg rows={OWL} pal={palOwl('#8d6e4f')} scale={2} label="" />
      </button>
    </div>
  )
}

const WORDS = {
  meow: 'rain',
  hoot: 'rain',
  'blue moon': 'city',
}

export default function Eggs() {
  const [raining, setRaining] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef(0)

  const say = (msg) => {
    setToast(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3200)
  }

  const start = () => {
    if (REDUCE()) {
      say('meow and hoot! Motion is turned off, so no rain this time.')
      return
    }
    setRaining((r) => {
      if (!r) setToast('')
      return true
    })
  }

  useEffect(() => {
    let buf = ''
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
      const el = e.target
      if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      buf = (buf + e.key.toLowerCase()).slice(-12)
      for (const [word, what] of Object.entries(WORDS)) {
        if (!buf.endsWith(word)) continue
        buf = ''
        if (what === 'rain') {
          start()
        } else {
          const on = document.documentElement.toggleAttribute('data-city')
          say(on ? 'Blue Moon. City mode on. Type it again to switch back.' : 'Back to the usual colours.')
        }
        return
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('critters', start)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('critters', start)
      clearTimeout(timer.current)
    }
  }, [])

  const done = (caught) => {
    setRaining(false)
    const n = caught.cat + caught.owl
    if (n > 0) say(`You caught ${caught.cat} cat${caught.cat === 1 ? '' : 's'} and ${caught.owl} owl${caught.owl === 1 ? '' : 's'}.`)
  }

  return (
    <>
      {raining && <Rain onDone={done} />}
      {raining && (
        <button className="rain-stop" onClick={() => setRaining(false)}>
          stop
        </button>
      )}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  )
}
