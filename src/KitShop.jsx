import { useEffect, useId, useRef, useState } from 'react'
import { kits, customColours, customInks } from './data'
import { REDUCE } from './sprites'
import { ART, LABELS } from './frontArt'
import PageHead from './Music'

// ---------- kit room (a tiny, completely fake online shop) ----------

// A little sticker on the chest of the custom shirt (a random one each time you flip to the front).
function FrontArt({ id, name, dy }) {
  const font = "'Courier New', monospace"
  const art = ART.find((x) => x.id === id)
  let body = null
  if (art?.rows) {
    const w = art.rows[0].length
    const h = art.rows.length
    const u = Math.min(1, 11 / Math.max(w, h))
    const x0 = 16 - (w * u) / 2
    const y0 = 15 - (h * u) / 2
    body = (
      <>
        <rect x="8.5" y="8" width="15" height="14" fill="#fff7e6" stroke="#1b1b1b" strokeWidth="0.5" />
        {art.rows.flatMap((r, j) =>
          [...r].map((ch, i) => (art.pal[ch] ? <rect key={`${i}-${j}`} x={x0 + i * u} y={y0 + j * u} width={u + 0.02} height={u + 0.02} fill={art.pal[ch]} /> : null)),
        )}
      </>
    )
  } else if (id === 'e404') {
    body = (
      <>
        <rect x="8" y="9" width="16" height="12" fill="#fff7e6" stroke="#1b1b1b" strokeWidth="0.5" />
        <text x="16" y="16" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily={font} fill="#e03a3e">404</text>
        <text x="16" y="19.5" textAnchor="middle" fontSize="2.3" fontWeight="700" fontFamily={font} textLength="13" lengthAdjust="spacingAndGlyphs" fill="#1b1b1b">design not found</text>
      </>
    )
  } else if (id === 'tag') {
    const n = (name || 'YOU').slice(0, 9)
    body = (
      <>
        <rect x="8" y="8" width="16" height="13" fill="#fff7e6" stroke="#1b1b1b" strokeWidth="0.5" />
        <rect x="8" y="8" width="16" height="3.4" fill="#e03a3e" />
        <text x="16" y="10.8" textAnchor="middle" fontSize="2.6" fontWeight="700" fontFamily={font} fill="#fff">HELLO</text>
        <text x="16" y="13.8" textAnchor="middle" fontSize="1.9" fontFamily={font} fill="#1b1b1b">my name is</text>
        <text x="16" y="18.6" textAnchor="middle" fontSize={Math.min(3.8, 13 / (n.length * 0.62))} fontWeight="700" fontFamily={font} fill="#1b1b1b">{n}</text>
      </>
    )
  } else {
    body = (
      <>
        <rect x="7.5" y="10" width="17" height="9" fill="#fff7e6" stroke="#1b1b1b" strokeWidth="0.5" />
        <text x="16" y="16" textAnchor="middle" fontSize="3.2" fontWeight="700" fontFamily={font} textLength="14.5" lengthAdjust="spacingAndGlyphs" fill="#1b1b1b">¯\_(~_~)_/¯</text>
      </>
    )
  }
  return <g transform={`translate(0 ${dy})`}>{body}</g>
}

// A pixel shirt. The back shows the name and number. The front shows the chest: a band, chevron
// or sash, and a plain wordmark. No badges or logos, just colours and words.
function Shirt({ kit, print, side = 'back', art }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { body, trim, ink = trim, stripe, fade, cut = 'tee', front } = kit
  const fill = fade ? `url(#g${uid})` : body
  const name = (print?.name ?? '').toUpperCase()
  const num = print?.num ?? ''
  const tank = cut === 'tank'
  const parts = tank
    ? [
        [8, 8, 16, 3],
        [6, 11, 20, 18],
        [8, 1, 5, 8],
        [19, 1, 5, 8],
      ]
    : [
        [0, 4, 7, 9],
        [25, 4, 7, 9],
        [6, 2, 20, 26],
      ]
  const fs = name.length > 7 ? 3 : 3.6
  const font = "'Courier New', monospace"
  const word = front?.word
  const design = front?.design ?? 'plain'
  const wordSize = word ? Math.min(3.6, 17 / (word.length * 0.62)) : 3.6

  return (
    <svg className="shirt" viewBox="0 0 32 30" shapeRendering="crispEdges" role="img" aria-label={`${kit.name}, ${side} of the shirt`}>
      <defs>
        {fade && (
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={body} />
            <stop offset="1" stopColor={fade} />
          </linearGradient>
        )}
        <clipPath id={`c${uid}`}>
          {parts.map(([x, y, w, h]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />
          ))}
        </clipPath>
      </defs>
      <g clipPath={`url(#c${uid})`}>
        <rect x="0" y="0" width="32" height="30" fill={fill} />
        {stripe && [4, 10, 16, 22, 28].map((x) => <rect key={x} x={x - 1} y="0" width="3" height="30" fill={stripe} />)}
      </g>
      {tank ? (
        <>
          <rect x="12" y="1" width="1" height="8" fill={trim} />
          <rect x="19" y="1" width="1" height="8" fill={trim} />
          <rect x="8" y="1" width="1" height="8" fill={trim} />
          <rect x="23" y="1" width="1" height="8" fill={trim} />
          <rect x="13" y="8" width="6" height="1" fill={trim} />
          <rect x="6" y="11" width="1" height="16" fill={trim} />
          <rect x="25" y="11" width="1" height="16" fill={trim} />
          <rect x="6" y="27" width="20" height="2" fill={trim} />
        </>
      ) : (
        <>
          <rect x="0" y="11" width="7" height="2" fill={trim} />
          <rect x="25" y="11" width="7" height="2" fill={trim} />
          <rect x="12" y="2" width="8" height="3" fill={trim} />
          {side === 'front' && <rect x="14" y="5" width="4" height="1" fill={trim} />}
          <rect x="6" y="26" width="20" height="2" fill={trim} />
          <rect x="0" y="4" width="7" height="1" fill="#000" opacity="0.15" />
          <rect x="25" y="4" width="7" height="1" fill="#000" opacity="0.15" />
        </>
      )}
      {side === 'back' ? (
        <>
          {name && (
            <text x="16" y={tank ? 17 : 12} textAnchor="middle" fontSize={fs} fontWeight="700" fontFamily={font} fill={ink}>
              {name}
            </text>
          )}
          <text x="16" y={tank ? 25 : name ? 22 : 19} textAnchor="middle" fontSize={name ? 9 : 11} fontWeight="700" fontFamily={font} fill={ink}>
            {num}
          </text>
        </>
      ) : art ? (
        <FrontArt id={art} name={name} dy={tank ? 3 : 0} />
      ) : tank ? (
        <>
          {word && (
            <text x="16" y="17" textAnchor="middle" fontSize={Math.min(3.4, 15 / (word.length * 0.62))} fontWeight="700" fontFamily={font} fill={ink}>
              {word}
            </text>
          )}
          <text x="16" y="25" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily={font} fill={ink}>
            {num}
          </text>
        </>
      ) : (
        <>
          {design === 'band' && <rect x="6" y="8" width="20" height="3" fill={trim} />}
          {design === 'chevron' &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <rect x={6 + i * 2} y={7 + i} width="3" height="1" fill={trim} />
                <rect x={23 - i * 2} y={7 + i} width="3" height="1" fill={trim} />
              </g>
            ))}
          {design === 'sash' && Array.from({ length: 9 }, (_, i) => <rect key={i} x={6 + i * 2} y={5 + i * 2} width="4" height="3" fill={trim} />)}
          {word && design !== 'sash' && (
            <text x="16" y={design === 'band' ? 18 : design === 'chevron' ? 20 : 15} textAnchor="middle" fontSize={wordSize} fontWeight="700" fontFamily={font} fill={ink}>
              {word}
            </text>
          )}
        </>
      )}
    </svg>
  )
}

const SIZES = ['S', 'M', 'L', 'XL']

function Card({ kit, onAdd }) {
  const [size, setSize] = useState('')
  const [name, setName] = useState(kit.print.name)
  const [num, setNum] = useState(kit.print.num)
  const [bodyHex, setBodyHex] = useState(kit.body)
  const [inkHex, setInkHex] = useState(kit.ink)
  const [cut, setCut] = useState(kit.cut)
  const [side, setSide] = useState('back')
  const [artIdx, setArtIdx] = useState(0)
  const [design, setDesign] = useState('random') // 'random' or the id of a front design
  const [added, setAdded] = useState(false)
  const [nudge, setNudge] = useState(false)

  // the shirt as it is right now (the custom one changes with the pickers)
  const look = kit.custom ? { ...kit, body: bodyHex, trim: inkHex, ink: inkHex, cut } : kit
  const print = { name: name.trim().toUpperCase(), num: String(num).trim() }

  // The custom shirt shows a quirky sticker on the front. By default it is a different one every flip,
  // or you can pick one from the list.
  const shuffle = () => {
    const next = Math.floor(Math.random() * (ART.length - 1))
    setArtIdx((i) => (next >= i ? next + 1 : next))
  }
  const flip = () => {
    if (side === 'back' && design === 'random') shuffle()
    setSide((s) => (s === 'back' ? 'front' : 'back'))
  }
  const chooseDesign = (v) => {
    setDesign(v)
    if (v === 'random') shuffle()
    else setArtIdx(Math.max(0, ART.findIndex((a) => a.id === v)))
    setSide('front')
  }

  const add = () => {
    if (!size) {
      setNudge(true)
      setTimeout(() => setNudge(false), 900)
      return
    }
    onAdd({ id: kit.id, kit: look, size, print })
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <article className="card kit">
      <div className="kit-art" style={{ background: `color-mix(in srgb, ${look.body} 22%, var(--paper))` }}>
        <Shirt kit={look} print={print} side={side} art={kit.custom ? ART[artIdx].id : undefined} />
        <span className="kit-tag">{kit.wish ? 'wishlist' : kit.tag}</span>
        <button className="flip" onClick={flip} aria-label={`Show the ${side === 'back' ? 'front' : 'back'}`}>
          ↻ {side === 'back' ? 'front' : 'back'}
        </button>
      </div>
      <h3>{kit.name}</h3>
      <p className="kit-blurb">{kit.blurb}</p>
      {kit.custom && (
        <>
          <div className="kit-print">
            <label>
              Name
              <input value={name} maxLength={9} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              No.
              <input value={num} inputMode="numeric" maxLength={2} onChange={(e) => setNum(e.target.value.replace(/\D/g, ''))} />
            </label>
          </div>
          <div className="swatches" role="radiogroup" aria-label="Shirt colour">
            {customColours.map((c) => (
              <button key={c.hex} role="radio" aria-checked={bodyHex === c.hex} aria-label={c.name} title={c.name} className={`sw ${bodyHex === c.hex ? 'on' : ''}`} style={{ background: c.hex }} onClick={() => setBodyHex(c.hex)} />
            ))}
          </div>
          <div className="swatches" role="radiogroup" aria-label="Print colour">
            <span className="sw-label">Print</span>
            {customInks.map((c) => (
              <button key={c.hex} role="radio" aria-checked={inkHex === c.hex} aria-label={`${c.name} print`} title={c.name} className={`sw small ${inkHex === c.hex ? 'on' : ''}`} style={{ background: c.hex }} onClick={() => setInkHex(c.hex)} />
            ))}
          </div>
          <div className="swatches" role="radiogroup" aria-label="Cut">
            <span className="sw-label">Cut</span>
            <span className="cuts">
              {['tee', 'tank'].map((c) => (
                <button key={c} role="radio" aria-checked={cut === c} className={cut === c ? 'on' : ''} onClick={() => setCut(c)}>
                  {c}
                </button>
              ))}
            </span>
          </div>
          <div className="swatches">
            <label className="sw-label" htmlFor={`front-${kit.id}`}>Front</label>
            <select id={`front-${kit.id}`} className="front-pick" value={design} onChange={(e) => chooseDesign(e.target.value)}>
              <option value="random">Surprise me</option>
              {ART.map((a) => (
                <option key={a.id} value={a.id}>
                  {LABELS[a.id]}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      <div className={`sizes ${nudge ? 'nudge' : ''}`} role="radiogroup" aria-label="Size">
        {SIZES.map((s) => (
          <button key={s} role="radio" aria-checked={size === s} className={size === s ? 'on' : ''} onClick={() => setSize(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="kit-foot">
        <span className="price">priceless</span>
        <button className={`add ${added ? 'ok' : ''}`} onClick={add}>
          {added ? 'Added ✓' : size ? 'Add to cart' : 'Pick a size'}
        </button>
      </div>
    </article>
  )
}

// shirts fall over the drawer when the deal is done
function Confetti({ colours }) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setOn(false), 5200)
    return () => clearTimeout(t)
  }, [])
  const [pieces] = useState(() =>
    Array.from({ length: 36 }, (_, i) => ({
      x: Math.random() * 100,
      d: Math.random() * 1.4,
      t: 2.4 + Math.random() * 1.8,
      r: Math.random() * 360 - 180,
      s: 14 + Math.random() * 14,
      i,
    })),
  )
  if (!on) return null
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <i key={p.i} style={{ left: `${p.x}%`, width: p.s, height: p.s, background: colours[p.i % colours.length], '--d': `${p.d}s`, '--t': `${p.t}s`, '--r': `${p.r}deg` }} />
      ))}
    </div>
  )
}

function Drawer({ items, onClose, onQty, onRemove, onClear }) {
  const [step, setStep] = useState('cart')
  const closeRef = useRef(null)
  const count = items.reduce((n, it) => n + it.qty, 0)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="drawer-wrap">
      <button className="drawer-back" onClick={onClose} aria-label="Close cart" tabIndex={-1} />
      <aside className="drawer" role="dialog" aria-label="Shopping cart">
        <header>
          <h3>{step === 'done' ? 'Deal done' : `Your bag (${count})`}</h3>
          <button ref={closeRef} className="mini" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </header>

        {step === 'done' ? (
          <div className="drawer-body done">
            {!REDUCE() && <Confetti colours={[...items.map((it) => it.kit.body), '#ffffff']} />}
            <p className="breaking">Breaking · Transfer news</p>
            <p className="big">HERE WE GO!</p>
            <ul className="signed">
              {items.map((it) => (
                <li key={it.key}>
                  {it.kit.custom ? (it.print.name ? `${it.print.name}'s custom shirt` : 'Custom shirt') : it.kit.name}
                  {it.qty > 1 ? ` x${it.qty}` : ''}: medical passed, fee priceless.
                </li>
              ))}
            </ul>
            <p>Contract runs until the wash cycle do us part. Nothing was charged, promise.</p>
            <button className="add" onClick={onClose}>
              Back to the shop
            </button>
            <button
              className="mini"
              onClick={() => {
                onClear()
                setStep('cart')
              }}
            >
              Empty the bag
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-body empty">
            <p className="big">Your bag is empty</p>
            <p>Pick a shirt and a size, then add it.</p>
            <button className="add" onClick={onClose}>
              Back to the shop
            </button>
          </div>
        ) : (
          <>
            <ul className="drawer-body lines">
              {items.map((it) => (
                <li key={it.key}>
                  <div className="thumb">
                    <Shirt kit={it.kit} print={it.print} />
                  </div>
                  <div className="line-info">
                    <strong>{it.kit.name}</strong>
                    <small>
                      Size {it.size}
                      {it.print.name || it.print.num ? ` · ${[it.print.name, it.print.num].filter(Boolean).join(' ')}` : ''}
                    </small>
                    <div className="qty">
                      <button className="mini" onClick={() => onQty(it.key, -1)} aria-label="One fewer">
                        −
                      </button>
                      <span aria-live="polite">{it.qty}</span>
                      <button className="mini" onClick={() => onQty(it.key, 1)} aria-label="One more">
                        +
                      </button>
                      <button className="link-btn" onClick={() => onRemove(it.key)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="price">priceless</span>
                </li>
              ))}
            </ul>
            <footer className="drawer-foot">
              <div className="total">
                <span>Total</span>
                <strong>priceless</strong>
              </div>
              <button className="add" onClick={() => setStep('done')}>
                Checkout
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}

const FILTERS = ['all', 'football', 'basketball', 'man city', 'custom']
// A small original shopping bag icon (drawn here, so it looks the same on every device)
function BagIcon() {
  return (
    <svg className="bag-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </svg>
  )
}

const ROWS = 2 // rows of kits shown before "See all"

function KitRoom() {
  const [filter, setFilter] = useState('all')
  const [more, setMore] = useState(false)
  const [cart, setCart] = useState([])
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const count = cart.reduce((n, it) => n + it.qty, 0)
  const list = kits.filter((k) => filter === 'all' || (filter === 'man city' ? k.city : k.tag === filter))
  // Show two full rows whatever the screen width, so the last row is never left half empty.
  const gridRef = useRef(null)
  const [cols, setCols] = useState(4)
  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const count = () => setCols(Math.max(1, getComputedStyle(el).gridTemplateColumns.split(' ').length))
    count()
    const ro = new ResizeObserver(count)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const FIRST = Math.max(cols * ROWS, 4)
  const cartRef = useRef(null)
  const [floatCart, setFloatCart] = useState(false)
  useEffect(() => {
    const el = cartRef.current
    if (!el) return
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64
    const io = new IntersectionObserver(([e]) => setFloatCart(!e.isIntersecting), { rootMargin: `-${navH}px 0px 0px 0px` })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const shown = more || filter !== 'all' ? list : list.slice(0, FIRST)

  const add = (item) => {
    const k = item.kit
    const key = `${item.id}|${k.body}|${k.ink}|${k.cut}|${item.size}|${item.print.name}|${item.print.num}`
    setCart((c) => {
      const hit = c.find((x) => x.key === key)
      return hit ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x)) : [...c, { ...item, key, qty: 1 }]
    })
    setBump(true)
    setTimeout(() => setBump(false), 400)
  }
  const qty = (key, d) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.max(1, x.qty + d) } : x)))
  const remove = (key) => setCart((c) => c.filter((x) => x.key !== key))
  const close = () => setOpen(false)

  return (
    <div className="kitroom">
      <div className="kit-bar">
        <h3>Shirts</h3>
        <div className="filters" role="group" aria-label="Filter shirts">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <button ref={cartRef} className={`cart-btn ${bump ? 'bump' : ''}`} onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
          <BagIcon /> Cart <span className="badge">{count}</span>
        </button>
      </div>
      {/* The same button floats at the corner once the real one has scrolled out of view */}
      {floatCart && !open && (
        <button className={`cart-btn float ${bump ? 'bump' : ''}`} onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
          <BagIcon /> Cart <span className="badge">{count}</span>
        </button>
      )}
      <p className="kit-lead">{'A very "official" online shop for the shirts I love. Nothing is for sale, but the cart works.'}</p>
      <div className="kit-grid" ref={gridRef}>
        {shown.map((k) => (
          <Card key={k.id} kit={k} onAdd={add} />
        ))}
      </div>
      {filter === 'all' && list.length > FIRST && (
        <p className="kit-more">
          <button className="add" onClick={() => setMore((m) => !m)}>
            {more ? 'Show fewer' : `See all ${list.length} kits`}
          </button>
        </p>
      )}
      {open && <Drawer items={cart} onClose={close} onQty={qty} onRemove={remove} onClear={() => setCart([])} />}
    </div>
  )
}

// The shop is its own page. Add more departments here later (scarves, boots, posters) and the
// department tabs appear by themselves once there is more than one.
const DEPARTMENTS = [{ id: 'kits', label: 'Kits', node: <KitRoom /> }]

export default function KitShop() {
  const [dept, setDept] = useState(DEPARTMENTS[0].id)
  const cur = DEPARTMENTS.find((d) => d.id === dept) ?? DEPARTMENTS[0]
  return (
    <section id="kits" className="page-section">
      <PageHead title="Kit room" mood="kits" />
      {DEPARTMENTS.length > 1 && (
        <div className="tabs" role="tablist">
          {DEPARTMENTS.map((d) => (
            <button key={d.id} role="tab" aria-selected={d.id === dept} className={`tab ${d.id === dept ? 'on' : ''}`} onClick={() => setDept(d.id)}>
              {d.label}
            </button>
          ))}
        </div>
      )}
      {cur.node}
    </section>
  )
}
