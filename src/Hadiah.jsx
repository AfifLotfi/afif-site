import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

// Hadiah Rahsia: a halal-friendly secret gift draw for a group of friends. No occasion needed.
//
// It is built so it cannot fall over: there is NO server, database or account. The draw happens in the organiser's
// browser, and every private "who did I get" link carries its own answer inside the link itself (after the #, which
// is never even sent to a server). The site only has to serve this one static page, however many circles use it.

const LS = 'hadiah.v1'
const MAX_PEOPLE = 60
const REASONS = ['End of semester', 'Graduation', 'Thank-you gifts', 'Just because', 'Raya']

// ---------- link packing (unicode-safe, URL-safe base64) ----------
const enc = new TextEncoder()
const dec = new TextDecoder()
const pack = (o) => {
  let s = ''
  enc.encode(JSON.stringify(o)).forEach((x) => (s += String.fromCharCode(x)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unpack = (s) => {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(dec.decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))))
  } catch {
    return null
  }
}
const linkFor = (kind, o) => `${location.origin}${location.pathname}#/hadiah/${kind}.${pack(o)}`
const parseRoute = (hash) => {
  const m = hash.replace(/^#\/?/, '').match(/^hadiah\/([gj])\.([\w-]+)/)
  return m ? { kind: m[1], data: unpack(m[2]) } : null
}

// ---------- the draw ----------
const rnd = (n) => {
  const a = new Uint32Array(1)
  const lim = Math.floor(2 ** 32 / n) * n
  do crypto.getRandomValues(a)
  while (a[0] >= lim)
  return a[0] % n
}
const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Returns an array: giver index -> receiver index, or null if the rules cannot be satisfied.
// Nobody gets themselves, nobody gets a banned name, and (when asked) nobody swaps with their giftee if avoidable.
function makeDraw(n, bans, noSwap) {
  const ok = (i, j) => i !== j && !bans.has(`${i}>${j}`)
  const matchTo = Array(n).fill(-1)
  const augment = (i, seen) => {
    for (let j = 0; j < n; j++) {
      if (ok(i, j) && !seen[j]) {
        seen[j] = true
        if (matchTo[j] < 0 || augment(matchTo[j], seen)) {
          matchTo[j] = i
          return true
        }
      }
    }
    return false
  }
  for (let i = 0; i < n; i++) if (!augment(i, [])) return null // the rules make a full draw impossible

  const attempt = (avoidSwaps) => {
    for (let k = 0; k < 80; k++) {
      const order = shuffle([...Array(n).keys()])
      const got = Array(n).fill(-1)
      const used = Array(n).fill(false)
      let nodes = 0
      const dfs = (p) => {
        if (p === n) return true
        if (++nodes > 20000) return false
        const i = order[p]
        for (const j of shuffle([...Array(n).keys()])) {
          if (used[j] || !ok(i, j) || (avoidSwaps && got[j] === i)) continue
          got[i] = j
          used[j] = true
          if (dfs(p + 1)) return true
          got[i] = -1
          used[j] = false
        }
        return false
      }
      if (dfs(0)) return got
    }
    return null
  }
  return (noSwap && n >= 4 && attempt(true)) || attempt(false)
}

// ---------- small helpers ----------
const clean = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 24)
const empty = {
  event: '',
  reason: '',
  budget: '',
  date: '',
  names: [],
  bans: [],
  noSwap: true,
  wishes: {},
  draw: null,
}
const load = () => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(LS) || '{}') }
  } catch {
    return empty
  }
}
const hasWish = (w) => !!(w && (w.l || w.a || w.x))
const prettyDate = (d) => {
  if (!d) return ''
  const t = new Date(`${d}T00:00:00`)
  return Number.isNaN(+t) ? d : t.toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.style.position = 'fixed'
    t.style.opacity = '0'
    document.body.appendChild(t)
    t.select()
    let done = false
    try {
      done = document.execCommand('copy')
    } catch {
      done = false
    }
    t.remove()
    return done
  }
}
const wa = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`

function CopyBtn({ text, label = 'Copy', cls = '' }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={`hd-btn ghost ${cls}`}
      onClick={async () => {
        if (await copy(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1600)
        }
      }}
    >
      {done ? 'Copied!' : label}
    </button>
  )
}

function WishFields({ w, onChange }) {
  const v = w || {}
  const set = (k, val) => onChange({ ...v, [k]: val.slice(0, k === 'l' ? 220 : 140) })
  return (
    <div className="hd-fields">
      <label>
        Things I love
        <textarea rows={2} value={v.l || ''} onChange={(e) => set('l', e.target.value)} placeholder="matcha, football, Lego, scented candles, anything from Daiso..." />
      </label>
      <label>
        Please avoid
        <input value={v.a || ''} onChange={(e) => set('a', e.target.value)} placeholder="not halal, allergies, things I already have..." />
      </label>
      <label>
        Handy to know
        <input value={v.x || ''} onChange={(e) => set('x', e.target.value)} placeholder="shirt size M, favourite colour blue..." />
      </label>
    </div>
  )
}

// ---------- the private reveal (link, or passing the phone around) ----------
function Reveal({ data, inPerson, onDone }) {
  const [stage, setStage] = useState(inPerson ? 'cover' : 'closed')
  // Esc backs out of the pass-the-phone screens (hiding the answer is always safe)
  useEffect(() => {
    if (!inPerson) return
    const on = (e) => e.key === 'Escape' && onDone()
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [inPerson, onDone])
  const w = data.w
  return (
    <div className="hd-reveal card">
      {stage === 'cover' && (
        <>
          <p className="hd-small">Pass the device to</p>
          <h3 className="hd-big">{data.n}</h3>
          <p>Only {data.n} should look at the next screen.</p>
          <div className="hd-actions" style={{ justifyContent: 'center' }}>
            <button className="hd-btn" onClick={() => setStage('closed')}>I am {data.n}</button>
            <button className="hd-btn ghost" onClick={onDone}>Cancel</button>
          </div>
        </>
      )}
      {stage === 'closed' && (
        <>
          <p className="hd-small">{data.e || 'Hadiah Rahsia'}</p>
          <h3 className="hd-big">Hi {data.n}!</h3>
          <button className="hd-env" onClick={() => setStage('open')} aria-label="Open to see who you got">
            <span aria-hidden="true">🎁</span>
            <b>Tap to see who you got</b>
          </button>
          <p className="hd-small">Make sure nobody is peeking.</p>
        </>
      )}
      {stage === 'open' && (
        <>
          <p className="hd-small">You are the secret gifter for</p>
          <h3 className="hd-big pop">{data.r}</h3>
          <ul className="hd-facts">
            {data.b ? <li><b>Budget</b> S${data.b}</li> : null}
            {data.d ? <li><b>Gifts exchanged on</b> {prettyDate(data.d)}</li> : null}
            {data.x ? <li><b>Reason</b> {data.x}</li> : null}
          </ul>
          {hasWish(w) ? (
            <div className="hd-wish">
              <h4>{data.r} says</h4>
              {w.l ? <p><b>Loves:</b> {w.l}</p> : null}
              {w.a ? <p><b>Please avoid:</b> {w.a}</p> : null}
              {w.x ? <p><b>Handy to know:</b> {w.x}</p> : null}
            </div>
          ) : (
            <p className="hd-small">{data.r} did not add any wishes, so a thoughtful surprise it is. Within budget, and halal of course.</p>
          )}
          <p className="hd-small">Keep it a secret until the exchange. This link keeps working, so you can come back to it any time.</p>
          <button className="hd-btn ghost" onClick={() => (inPerson ? onDone() : setStage('closed'))}>
            {inPerson ? 'Hide it and pass the device back' : 'Hide it again'}
          </button>
        </>
      )}
    </div>
  )
}

// ---------- a friend adds what they love ----------
function Join({ data }) {
  const [me, setMe] = useState('')
  const [w, setW] = useState({})
  const names = Array.isArray(data.names) ? data.names : []
  const code = me ? `HADIAH-WISH:${pack({ n: me, ...w })}` : ''
  const msg = `Hi! My wishes for ${data.e || 'our gift circle'} ${code}`
  return (
    <div className="hd-reveal card">
      <p className="hd-small">{data.e || 'Hadiah Rahsia'}</p>
      <h3 className="hd-big">Tell your gifter what you love</h3>
      <p>Your gifter will see this, but not who you are. You can skip it, the draw works either way.</p>
      <div className="hd-chips">
        {names.map((n) => (
          <button key={n} className={`hd-chip pick ${me === n ? 'on' : ''}`} onClick={() => setMe(n)}>
            {n}
          </button>
        ))}
      </div>
      {me && (
        <>
          <WishFields w={w} onChange={setW} />
          <p className="hd-small">Send this to the organiser, then they paste it in. It is fine to send it in the group chat, the wishes are not a secret.</p>
          <div className="hd-actions">
            <a className="hd-btn" href={wa(msg)} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            <CopyBtn text={msg} label="Copy message" />
          </div>
        </>
      )}
    </div>
  )
}

// ---------- the organiser ----------
function Organiser() {
  const [s, setS] = useState(load)
  const [nameIn, setNameIn] = useState('')
  const [banA, setBanA] = useState('')
  const [banB, setBanB] = useState('')
  const [both, setBoth] = useState(true)
  const [paste, setPaste] = useState('')
  const [pasteMsg, setPasteMsg] = useState('')
  const [err, setErr] = useState('')
  const [edit, setEdit] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [showFor, setShowFor] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(LS, JSON.stringify(s))
    } catch {
      /* private mode: the draw still works, it just will not be remembered */
    }
  }, [s])
  const upd = (p) => setS((prev) => ({ ...prev, ...p }))

  const addNames = (raw) => {
    const have = new Set(s.names.map((n) => n.toLowerCase()))
    const next = [...s.names]
    for (const part of raw.split(/[\n,;]+/)) {
      const n = clean(part)
      if (n && !have.has(n.toLowerCase()) && next.length < MAX_PEOPLE) {
        have.add(n.toLowerCase())
        next.push(n)
      }
    }
    upd({ names: next, draw: null })
    setNameIn('')
  }
  const removeName = (n) =>
    upd({
      names: s.names.filter((x) => x !== n),
      bans: s.bans.filter(([a, b]) => a !== n && b !== n),
      wishes: Object.fromEntries(Object.entries(s.wishes).filter(([k]) => k !== n)),
      draw: null,
    })
  const addBan = () => {
    if (!banA || !banB || banA === banB) return
    const have = new Set(s.bans.map((b) => b.join('>')))
    const add = [[banA, banB], ...(both ? [[banB, banA]] : [])].filter((b) => !have.has(b.join('>')))
    upd({ bans: [...s.bans, ...add], draw: null })
    setBanA('')
    setBanB('')
  }
  const onPaste = (text) => {
    setPaste(text)
    const found = []
    const wishes = { ...s.wishes }
    for (const m of text.matchAll(/HADIAH-WISH:([\w-]+)/g)) {
      const o = unpack(m[1])
      const who = o && s.names.find((n) => n.toLowerCase() === String(o.n).toLowerCase())
      if (who) {
        wishes[who] = { l: o.l || '', a: o.a || '', x: o.x || '' }
        found.push(who)
      }
    }
    if (found.length) {
      upd({ wishes })
      setPasteMsg(`Added wishes for ${[...new Set(found)].join(', ')}.`)
      setPaste('')
    } else {
      setPasteMsg(/HADIAH/i.test(text) ? 'No wishes found in that text. Check the names match the circle, and paste the whole message.' : '')
    }
  }

  const base = { e: s.event.trim(), b: String(s.budget).trim(), d: s.date, x: s.reason.trim() }
  const inviteLink = s.names.length ? linkFor('j', { v: 1, e: base.e, b: base.b, d: base.d, names: s.names }) : ''
  const wishCount = s.names.filter((n) => hasWish(s.wishes[n])).length

  const draw = () => {
    setErr('')
    if (s.names.length < 3) return setErr('Add at least 3 people to draw.')
    const idx = new Map(s.names.map((n, i) => [n, i]))
    const bans = new Set(s.bans.map(([a, b]) => `${idx.get(a)}>${idx.get(b)}`))
    const got = makeDraw(s.names.length, bans, s.noSwap)
    if (!got) return setErr('Those rules leave nobody for someone to get. Remove a rule or add more people, then try again.')
    upd({ draw: s.names.map((g, i) => ({ g, r: s.names[got[i]] })) })
    setConfirm(false)
    window.scrollTo({ top: 0 })
  }

  const payloadFor = (p) => ({ v: 1, ...base, n: p.g, r: p.r, w: hasWish(s.wishes[p.r]) ? s.wishes[p.r] : null })
  const myLink = (p) => linkFor('g', payloadFor(p))
  const msgFor = (p) => `Hi ${p.g}! Here is your private link for ${base.e || 'our gift circle'}. Open it to see who you got. Please keep it to yourself: ${myLink(p)}`

  // ----- after the draw -----
  if (s.draw) {
    const swaps = s.draw.filter((p) => s.draw.find((q) => q.g === p.r)?.r === p.g).length / 2
    return (
      <>
        {showFor !== null && (
          <div className="hd-over" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setShowFor(null)}>
            <Reveal key={showFor} data={payloadFor(s.draw[showFor])} inPerson onDone={() => setShowFor(null)} />
          </div>
        )}
        <section className="card hd-sec">
          <h3>The draw is done 🎉 ({s.draw.length} people)</h3>
          <p>
            Send each person <b>their own</b> link, one by one, in a private chat. Tap their name below to share it, or use
            <b> Show on this device</b> if you are all together and want to pass it around.
          </p>
          <p className="hd-small">
            Links hold the answers, so please do not open anyone else&apos;s. Nothing is stored on any server. This page remembers your draw on this
            device, so you can come back and resend a link any time.
            {swaps > 0 ? ` Heads up: with these rules ${swaps} pair${swaps > 1 ? 's' : ''} had to swap gifts with each other.` : ''}
          </p>
          <ul className="hd-people">
            {s.draw.map((p, i) => (
              <li key={p.g}>
                <span className="hd-pname">{p.g}</span>
                <span className="hd-actions">
                  <a className="hd-btn" href={wa(msgFor(p))} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <CopyBtn text={myLink(p)} label="Copy link" />
                  <button className="hd-btn ghost" onClick={() => setShowFor(i)}>Show on this device</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card hd-sec">
          <h3>Need to change something?</h3>
          {!confirm ? (
            <div className="hd-actions">
              <button className="hd-btn ghost" onClick={() => setConfirm(true)}>Edit the group or redraw</button>
              <button className="hd-btn ghost" onClick={() => setS(empty)}>Start a brand new circle</button>
            </div>
          ) : (
            <>
              <p>Old links stop being the right answers once you redraw, so tell everyone to use the new ones.</p>
              <div className="hd-actions">
                <button className="hd-btn" onClick={() => {
                  upd({ draw: null })
                  setConfirm(false)
                }}>Yes, go back</button>
                <button className="hd-btn ghost" onClick={() => setConfirm(false)}>No, keep this draw</button>
              </div>
            </>
          )}
        </section>
      </>
    )
  }

  // ----- before the draw -----
  return (
    <>
      <section className="card hd-sec">
        <h3><span className="hd-n">1</span> Who is in the circle?</h3>
        <label className="hd-lab">
          Name your circle (optional)
          <input value={s.event} maxLength={40} onChange={(e) => upd({ event: e.target.value })} placeholder="e.g. SIT gang hadiah rahsia" />
        </label>
        <label className="hd-lab">
          Add names. Type one, or paste a whole list
          <span className="hd-inline">
            <input
              value={nameIn}
              onChange={(e) => setNameIn(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addNames(nameIn)
                }
              }}
              onPaste={(e) => {
                const t = e.clipboardData.getData('text')
                if (/[\n,;]/.test(t)) {
                  e.preventDefault()
                  addNames(t)
                }
              }}
              placeholder="Type a name, press Enter"
            />
            <button className="hd-btn" onClick={() => addNames(nameIn)}>Add</button>
          </span>
        </label>
        <div className="hd-chips">
          {s.names.map((n) => (
            <span key={n} className="hd-chip">
              {n}
              <button onClick={() => removeName(n)} aria-label={`Remove ${n}`}>×</button>
            </span>
          ))}
          {!s.names.length && <span className="hd-small">Nobody yet. You need at least 3 people, and you can include yourself.</span>}
        </div>
      </section>

      <section className="card hd-sec">
        <h3><span className="hd-n">2</span> The details</h3>
        <div className="hd-grid">
          <label className="hd-lab">
            Budget (S$)
            <input inputMode="decimal" value={s.budget} maxLength={6} onChange={(e) => upd({ budget: e.target.value.replace(/[^\d.]/g, '') })} placeholder="e.g. 15" />
          </label>
          <label className="hd-lab">
            Gift exchange date
            <input
              type="date"
              value={s.date}
              onChange={(e) => upd({ date: e.target.value })}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker()
                } catch {
                  /* older browsers: the typed fields still work */
                }
              }}
            />
          </label>
        </div>
        <label className="hd-lab">
          Reason for the gifts (optional, and no occasion is needed)
          <input value={s.reason} maxLength={40} onChange={(e) => upd({ reason: e.target.value })} placeholder="e.g. End of semester" />
        </label>
        <div className="hd-chips">
          {REASONS.map((r) => (
            <button key={r} className={`hd-chip pick ${s.reason === r ? 'on' : ''}`} onClick={() => upd({ reason: r })}>{r}</button>
          ))}
        </div>

        <h4>Who cannot get whom? (optional)</h4>
        <p className="hd-small">For couples, siblings or anyone who already buys for each other.</p>
        <div className="hd-inline wrap">
          <select value={banA} onChange={(e) => setBanA(e.target.value)} aria-label="First person">
            <option value="">Choose a person</option>
            {s.names.map((n) => <option key={n}>{n}</option>)}
          </select>
          <span>cannot get</span>
          <select value={banB} onChange={(e) => setBanB(e.target.value)} aria-label="Second person">
            <option value="">Choose a person</option>
            {s.names.filter((n) => n !== banA).map((n) => <option key={n}>{n}</option>)}
          </select>
          <label className="hd-check"><input type="checkbox" checked={both} onChange={(e) => setBoth(e.target.checked)} /> both ways</label>
          <button className="hd-btn ghost" onClick={addBan}>Add rule</button>
        </div>
        <div className="hd-chips">
          {s.bans.map(([a, b]) => (
            <span key={`${a}>${b}`} className="hd-chip">
              {a} ✕ {b}
              <button onClick={() => upd({ bans: s.bans.filter(([x, y]) => !(x === a && y === b)), draw: null })} aria-label="Remove rule">×</button>
            </span>
          ))}
        </div>
        <label className="hd-check big">
          <input type="checkbox" checked={s.noSwap} onChange={(e) => upd({ noSwap: e.target.checked })} /> Avoid swaps (so if I get you, you do not get me)
        </label>
      </section>

      <section className="card hd-sec">
        <h3><span className="hd-n">3</span> Wishes <span className="hd-opt">optional</span></h3>
        <p>Let everyone say what they love, so gifters are never lost. Your gifter sees these when they open their link.</p>
        {s.names.length < 2 ? (
          <p className="hd-small">Add your names first.</p>
        ) : (
          <>
            <div className="hd-actions">
              <CopyBtn text={inviteLink} label="Copy wish link for the group chat" cls="solid" />
              <a className="hd-btn ghost" href={wa(`Add what you love for ${base.e || 'our gift circle'} so your gifter knows what to get you: ${inviteLink}`)} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
            </div>
            <label className="hd-lab">
              When friends send their wish messages back, paste them here (all at once is fine)
              <textarea rows={2} value={paste} onChange={(e) => onPaste(e.target.value)} placeholder="Paste messages containing HADIAH-WISH..." />
            </label>
            {pasteMsg && <p className="hd-ok" role="status">{pasteMsg}</p>}
            <p className="hd-small">{wishCount} of {s.names.length} have added wishes. Tap a name to add or edit by hand.</p>
            <div className="hd-chips">
              {s.names.map((n) => (
                <button key={n} className={`hd-chip pick ${hasWish(s.wishes[n]) ? 'done' : ''} ${edit === n ? 'on' : ''}`} onClick={() => setEdit(edit === n ? '' : n)}>
                  {hasWish(s.wishes[n]) ? '✓ ' : ''}{n}
                </button>
              ))}
            </div>
            {edit && <WishFields w={s.wishes[edit]} onChange={(w) => upd({ wishes: { ...s.wishes, [edit]: w } })} />}
          </>
        )}
      </section>

      <section className="card hd-sec hd-go">
        <h3><span className="hd-n">4</span> Draw!</h3>
        {err && <p className="hd-err" role="alert">{err}</p>}
        <button className="hd-btn big" onClick={draw}>Draw the names</button>
        <p className="hd-small">The draw happens right here in your browser. Nobody, including me, can see your names or your results.</p>
      </section>
    </>
  )
}

export default function Hadiah() {
  const hash = useSyncExternalStore(
    (cb) => (window.addEventListener('hashchange', cb), () => window.removeEventListener('hashchange', cb)),
    () => location.hash,
  )
  const route = useMemo(() => parseRoute(hash), [hash])
  const bad = route && !route.data
  const dataOk = route?.data && typeof route.data === 'object'

  return (
    <div className="hd">
      <div className="page-head">
        <h2>Hadiah Rahsia</h2>
      </div>
      {!route && (
        <p className="hd-lead">
          A halal-friendly secret gift draw for your friends. No occasion needed, just a budget and a little mystery. No sign-in, no emails, no
          ads, and it works on any phone or computer.
        </p>
      )}
      {route?.kind === 'g' && dataOk && <Reveal data={route.data} />}
      {route?.kind === 'j' && dataOk && <Join data={route.data} />}
      {bad && (
        <section className="card hd-sec">
          <h3>This link looks incomplete</h3>
          <p>Part of it may have been cut off when it was copied. Ask the organiser to send it again.</p>
        </section>
      )}
      {route && (
        <p className="hd-small">
          <a href="#/hadiah" onClick={() => window.scrollTo({ top: 0 })}>Start your own circle</a>
        </p>
      )}
      {!route && <Organiser />}
    </div>
  )
}
