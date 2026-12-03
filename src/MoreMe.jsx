import { useEffect, useId, useRef, useState } from 'react'
import { kits, music, customColours, customInks } from './data'
import { REDUCE } from './sprites'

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

const SPOTIFY_BLUE_MOON = 'https://open.spotify.com/search/blue%20moon%20man%20city'

// A pixel shirt. Back view shows the name and number, front view shows the chest.
// On City kits the badge and the sleeve patch are secret buttons.
function Shirt({ kit, print, side = 'back', onBadge }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { body, trim, ink = trim, stripe, fade, cut = 'tee', city } = kit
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
  const key = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onBadge?.()
    }
  }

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
      ) : (
        <>
          {tank && (
            <text x="16" y="23" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={font} fill={ink}>
              {num}
            </text>
          )}
          {city && (
            <>
              <g className="badge-hit" role="button" tabIndex={0} aria-label="Club badge" onClick={onBadge} onKeyDown={key}>
                <rect x="17" y="6" width="9" height="9" fill="transparent" />
                <rect x="20" y="7" width="3" height="1" fill={ink} />
                <rect x="19" y="8" width="5" height="5" fill={ink} />
                <rect x="20" y="13" width="3" height="1" fill={ink} />
                <rect x="21" y="9" width="1" height="3" fill={body} />
                <rect x="20" y="10" width="3" height="1" fill={body} />
              </g>
              <g className="badge-hit" role="button" tabIndex={0} aria-label="Sleeve patch" onClick={onBadge} onKeyDown={key}>
                <rect x="0" y="5" width="7" height="7" fill="transparent" />
                <rect x="1" y="6" width="5" height="4" fill={ink} />
                <rect x="2" y="7" width="3" height="2" fill={body} />
              </g>
            </>
          )}
        </>
      )}
    </svg>
  )
}

const SIZES = ['S', 'M', 'L', 'XL']

function Card({ kit, onAdd, onCity }) {
  const [size, setSize] = useState('')
  const [name, setName] = useState(kit.print.name)
  const [num, setNum] = useState(kit.print.num)
  const [bodyHex, setBodyHex] = useState(kit.body)
  const [inkHex, setInkHex] = useState(kit.ink)
  const [cut, setCut] = useState(kit.cut)
  const [side, setSide] = useState('back')
  const [added, setAdded] = useState(false)
  const [nudge, setNudge] = useState(false)

  // the shirt as it is right now (the custom one changes with the pickers)
  const look = kit.custom ? { ...kit, body: bodyHex, trim: inkHex, ink: inkHex, cut } : kit
  const print = { name: name.trim().toUpperCase(), num: String(num).trim() }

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
        <Shirt kit={look} print={print} side={side} onBadge={onCity} />
        <span className="kit-tag">{kit.wish ? 'wishlist' : kit.tag}</span>
        <button className="flip" onClick={() => setSide((s) => (s === 'back' ? 'front' : 'back'))} aria-label={`Show the ${side === 'back' ? 'front' : 'back'}`}>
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
            <span className="cuts" role="radiogroup" aria-label="Cut">
              {['tee', 'tank'].map((c) => (
                <button key={c} role="radio" aria-checked={cut === c} className={cut === c ? 'on' : ''} onClick={() => setCut(c)}>
                  {c}
                </button>
              ))}
            </span>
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
                  {it.kit.name}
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

// The sticky mini player that shows up for a moment when the City badge is clicked.
// It never plays anything on its own. With a clip in data.js it plays that, otherwise it links to Spotify.
function CityPlayer({ onClose }) {
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    const t = setTimeout(() => closeRef.current(), 30000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="city-player" role="region" aria-label="Now playing">
      <div className="vinyl spin small" aria-hidden="true">
        <span />
      </div>
      <div className="player-text">
        <span className="player-label">
          <Equaliser live /> Now playing
        </span>
        <strong className="player-title">Blue Moon</strong>
        <span className="player-artist">The City anthem</span>
      </div>
      {music.cityAudio ? (
        <audio controls autoPlay src={music.cityAudio} />
      ) : (
        <a className="mini open" href={SPOTIFY_BLUE_MOON} target="_blank" rel="noopener noreferrer">
          Play on Spotify
        </a>
      )}
      <button className="mini" onClick={onClose} aria-label="Close player">
        ✕
      </button>
    </div>
  )
}

const FILTERS = ['all', 'football', 'basketball', 'man city', 'custom']
const FIRST = 6

function KitRoom({ onCity }) {
  const [filter, setFilter] = useState('all')
  const [more, setMore] = useState(false)
  const [cart, setCart] = useState([])
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const count = cart.reduce((n, it) => n + it.qty, 0)
  const list = kits.filter((k) => filter === 'all' || (filter === 'man city' ? k.city : k.tag === filter))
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
      <p className="kit-lead">{'A very "official" online shop for the shirts I love. Nothing is for sale, but the cart works.'}</p>
      <div className="kit-grid">
        {shown.map((k) => (
          <Card key={k.id} kit={k} onAdd={add} onCity={onCity} />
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

export default function MoreMe() {
  const [player, setPlayer] = useState(false)

  // Clicking a City badge flips the whole site to sky blue and shows the player for a moment.
  // Clicking it again switches back.
  const toggleCity = () => {
    const on = document.documentElement.toggleAttribute('data-city')
    setPlayer(on)
  }

  return (
    <section id="more">
      <h2>More me</h2>
      <p className="lead">What is on repeat, and a few shirts I love.</p>
      <NowPlaying />
      <KitRoom onCity={toggleCity} />
      {player && <CityPlayer onClose={() => setPlayer(false)} />}
    </section>
  )
}
