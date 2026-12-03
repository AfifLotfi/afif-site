import { useEffect, useRef, useState } from 'react'
import { kits, music } from './data'

// ---------- music card ----------

function Equaliser({ live }) {
  return (
    <span className={`eq ${live ? 'live' : ''}`} aria-hidden="true">
      <i /><i /><i /><i /><i />
    </span>
  )
}

function NowPlaying() {
  const [live, setLive] = useState(null) // { title, artist, playing, url }
  const [i, setI] = useState(0)
  const hasLive = Boolean(music.lastfmUser && music.lastfmKey)

  useEffect(() => {
    if (!hasLive) return
    let off = false
    const q = new URLSearchParams({
      method: 'user.getrecenttracks',
      user: music.lastfmUser,
      api_key: music.lastfmKey,
      format: 'json',
      limit: '1',
    })
    fetch(`https://ws.audioscrobbler.com/2.0/?${q}`)
      .then((r) => r.json())
      .then((d) => {
        const t = d?.recenttracks?.track
        const tr = Array.isArray(t) ? t[0] : t
        if (!off && tr) {
          setLive({
            title: tr.name,
            artist: tr.artist?.['#text'] ?? '',
            playing: tr['@attr']?.nowplaying === 'true',
            url: tr.url,
          })
        }
      })
      .catch(() => {})
    return () => {
      off = true
    }
  }, [hasLive])

  const picks = music.picks
  let label = 'Listening'
  let title = "What's on my Spotify"
  let artist = 'Come and see'
  let url = music.spotify
  let playing = true

  if (live) {
    label = live.playing ? 'Now playing' : 'Last played'
    ;({ title, artist, url, playing } = live)
  } else if (picks.length) {
    const p = picks[i % picks.length]
    label = 'On repeat'
    title = p.title
    artist = p.artist
    url = p.url || music.spotify
  }

  return (
    <div className="card player">
      <div className={`vinyl ${playing ? 'spin' : ''}`} aria-hidden="true">
        <span />
      </div>
      <div className="player-text">
        <span className="player-label">
          <Equaliser live={playing} /> {label}
        </span>
        <strong className="player-title">{title}</strong>
        <span className="player-artist">{artist}</span>
      </div>
      <div className="player-actions">
        {!live && picks.length > 1 && (
          <>
            <button className="mini" onClick={() => setI((n) => (n + picks.length - 1) % picks.length)} aria-label="Previous song">
              ◀
            </button>
            <button className="mini" onClick={() => setI((n) => (n + 1) % picks.length)} aria-label="Next song">
              ▶
            </button>
          </>
        )}
        <a className="mini open" href={url} target="_blank" rel="noopener noreferrer">
          Open in Spotify
        </a>
      </div>
    </div>
  )
}

// ---------- kit room (a tiny, completely fake online shop) ----------

function Shirt({ body, trim, name, num }) {
  return (
    <svg className="shirt" viewBox="0 0 32 30" shapeRendering="crispEdges" role="img" aria-label={`Shirt ${name} ${num}`}>
      <rect x="0" y="4" width="7" height="9" fill={body} />
      <rect x="25" y="4" width="7" height="9" fill={body} />
      <rect x="6" y="2" width="20" height="26" fill={body} />
      <rect x="0" y="11" width="7" height="2" fill={trim} />
      <rect x="25" y="11" width="7" height="2" fill={trim} />
      <rect x="12" y="2" width="8" height="3" fill={trim} />
      <rect x="6" y="26" width="20" height="2" fill={trim} />
      <rect x="0" y="4" width="7" height="1" fill="#000" opacity="0.15" />
      <rect x="25" y="4" width="7" height="1" fill="#000" opacity="0.15" />
      {name && (
        <text x="16" y="12" textAnchor="middle" fontSize="3.6" fontWeight="700" fontFamily="'Courier New', monospace" fill={trim}>
          {name}
        </text>
      )}
      <text x="16" y={name ? 22 : 19} textAnchor="middle" fontSize={name ? 9 : 11} fontWeight="700" fontFamily="'Courier New', monospace" fill={trim}>
        {num}
      </text>
    </svg>
  )
}

const SIZES = ['S', 'M', 'L', 'XL']
const FILTERS = ['all', 'football', 'basketball', 'custom']

function Card({ kit, onAdd }) {
  const [size, setSize] = useState('')
  const [name, setName] = useState(kit.print.name)
  const [num, setNum] = useState(kit.print.num)
  const [added, setAdded] = useState(false)
  const [nudge, setNudge] = useState(false)

  const add = () => {
    if (!size) {
      setNudge(true)
      setTimeout(() => setNudge(false), 900)
      return
    }
    onAdd({ id: kit.id, kit, size, print: { name: name.trim().toUpperCase(), num: String(num).trim() } })
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <article className="card kit">
      <div className="kit-art" style={{ background: `color-mix(in srgb, ${kit.body} 22%, var(--paper))` }}>
        <Shirt body={kit.body} trim={kit.trim} name={name.toUpperCase()} num={num} />
        <span className="kit-tag">{kit.tag}</span>
      </div>
      <h3>{kit.name}</h3>
      <p className="kit-blurb">{kit.blurb}</p>
      {kit.custom && (
        <div className="kit-print">
          <label>
            Name
            <input value={name} maxLength={8} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            No.
            <input value={num} inputMode="numeric" maxLength={2} onChange={(e) => setNum(e.target.value.replace(/\D/g, ''))} />
          </label>
        </div>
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
          <h3>{step === 'done' ? 'Order placed?' : `Your bag (${count})`}</h3>
          <button ref={closeRef} className="mini" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </header>

        {step === 'done' ? (
          <div className="drawer-body done">
            <p className="big">Nothing was charged 😄</p>
            <p>None of these are for sale, but I like that you got all the way to checkout. Say hi instead?</p>
            <a className="add" href="#links" onClick={onClose}>
              Say hi
            </a>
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
                    <Shirt body={it.kit.body} trim={it.kit.trim} name={it.print.name} num={it.print.num} />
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

function KitRoom() {
  const [filter, setFilter] = useState('all')
  const [cart, setCart] = useState([])
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const count = cart.reduce((n, it) => n + it.qty, 0)
  const shown = kits.filter((k) => filter === 'all' || k.tag === filter)

  const add = (item) => {
    const key = `${item.id}|${item.size}|${item.print.name}|${item.print.num}`
    setCart((c) => {
      const hit = c.find((x) => x.key === key)
      return hit ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x)) : [...c, { ...item, key, qty: 1 }]
    })
    setBump(true)
    setTimeout(() => setBump(false), 400)
  }
  const qty = (key, d) =>
    setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.max(1, x.qty + d) } : x)))
  const remove = (key) => setCart((c) => c.filter((x) => x.key !== key))
  const close = () => setOpen(false)

  return (
    <div className="kitroom">
      <div className="kit-bar">
        <h3>Kit room</h3>
        <div className="filters" role="group" aria-label="Filter shirts">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <button className={`cart-btn ${bump ? 'bump' : ''}`} onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
          🛍 Cart <span className="badge">{count}</span>
        </button>
      </div>
      <p className="kit-lead">A very official online shop for shirts I love. Nothing is for sale, but the cart works.</p>
      <div className="kit-grid">
        {shown.map((k) => (
          <Card key={k.id} kit={k} onAdd={add} />
        ))}
      </div>
      {open && <Drawer items={cart} onClose={close} onQty={qty} onRemove={remove} onClear={() => setCart([])} />}
    </div>
  )
}

export default function OffClock() {
  return (
    <section id="offclock">
      <h2>Off the clock</h2>
      <p className="lead">The bits that are not on the CV: what is on repeat, and a few shirts I love.</p>
      <NowPlaying />
      <KitRoom />
    </section>
  )
}
