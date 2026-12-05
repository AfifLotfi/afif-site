import { useEffect, useState } from 'react'
import { THEMES, PAIRS } from './imposterWords'
import { pick, rnd, shuffle } from './rand'

// Imposter: a pass-the-device party game. Everyone gets the same secret word except the imposter(s), who have to
// blend in. Like the Hadiah draw there is no server: the roles are dealt in this browser and nothing leaves the device.
//
// Two ways to play:
//   Classic       - imposters only know the theme (or nothing at all, if you turn the hint off)
//   Similar word  - imposters get a CLOSE word and do not know they are the imposter until the reveal

const LS = 'imposter.v1'
const MAX_PLAYERS = 20
const clean = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 20)
const defaults = { names: [], imps: 1, random: false, mode: 'classic', themes: [], custom: '', hint: true, mins: 3, scores: {}, recent: [] }
const load = () => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(LS) || '{}') }
  } catch {
    return defaults
  }
}
const maxImps = (n) => Math.max(1, Math.floor((n - 1) / 2))
const customWords = (s) => [...new Set(s.custom.split(/[\n,;]+/).map(clean).filter(Boolean))]

// ---------- dealing a round ----------
function deal(s) {
  const n = s.names.length
  const k = s.random ? 1 + rnd(maxImps(n)) : Math.min(s.imps, maxImps(n))
  const imp = new Set(shuffle([...Array(n).keys()]).slice(0, k))
  let word
  let alt = ''
  let theme
  let key
  if (s.mode === 'similar') {
    const fresh = PAIRS.filter((p) => !s.recent.includes(`${p[1]}|${p[2]}`))
    const p = pick(fresh.length ? fresh : PAIRS)
    const flip = rnd(2) === 1
    ;[theme, word, alt] = [p[0], flip ? p[2] : p[1], flip ? p[1] : p[2]]
    key = `${p[1]}|${p[2]}`
  } else {
    const chosen = s.themes.length ? s.themes : THEMES.map((t) => t.id)
    let items = THEMES.filter((t) => chosen.includes(t.id)).flatMap((t) => t.words.map((w) => ({ theme: t.name, word: w })))
    if (chosen.includes('custom')) items = [...items, ...customWords(s).map((w) => ({ theme: 'Your own words', word: w }))]
    const fresh = items.filter((i) => !s.recent.includes(i.word))
    const it = pick(fresh.length ? fresh : items)
    ;({ word, theme } = it)
    key = it.word
  }
  const roles = s.names.map((name, i) => ({ name, imp: imp.has(i) }))
  const start = rnd(n)
  return { roles, word, alt, theme, key, k, order: roles.map((_, i) => roles[(start + i) % n].name), idx: 0, stage: 'deal', endAt: null }
}

// ---------- one player privately sees their role ----------
function Deal({ round, s, onNext, onQuit }) {
  const [open, setOpen] = useState(false)
  const r = round.roles[round.idx]
  const last = round.idx === round.roles.length - 1
  const similar = s.mode === 'similar'
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onQuit()
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onQuit])
  return (
    <div className="hd-reveal card">
      <p className="hd-small">Player {round.idx + 1} of {round.roles.length}</p>
      {!open ? (
        <>
          <p className="hd-small">Pass the device to</p>
          <h3 className="hd-big">{r.name}</h3>
          <p>Only {r.name} should look at the next screen.</p>
          <div className="hd-actions" style={{ justifyContent: 'center' }}>
            <button className="hd-btn" onClick={() => setOpen(true)}>I am {r.name}</button>
            <button className="hd-btn ghost" onClick={onQuit}>Quit round</button>
          </div>
        </>
      ) : (
        <>
          <p className="hd-small">Theme: <b>{round.theme}</b></p>
          {r.imp && !similar ? (
            <>
              <h3 className="hd-big pop im-red">You are the IMPOSTER</h3>
              <p>{s.hint ? `Everyone else knows the secret word. Blend in with the theme: ${round.theme}.` : 'You get no hint. Listen carefully and blend in.'}</p>
            </>
          ) : (
            <>
              <p className="hd-small">Your secret word is</p>
              <h3 className="hd-big pop">{r.imp ? round.alt : round.word}</h3>
              <p>Give a clue that shows you know it, without making it too easy for the imposter.</p>
            </>
          )}
          <button className="hd-btn ghost" onClick={onNext}>
            {last ? 'Hide it and start the game' : 'Hide it and pass on'}
          </button>
        </>
      )}
    </div>
  )
}

// ---------- the discussion ----------
function Play({ round, s, onReveal }) {
  const [endAt, setEndAt] = useState(() => (s.mins ? Date.now() + s.mins * 60000 : null))
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!endAt) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [endAt])
  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : null
  const mmss = left == null ? '' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  return (
    <div className="hd-reveal card">
      <p className="hd-small">Theme</p>
      <h3 className="hd-big">{round.theme}</h3>
      <p>
        <b>{round.order[0]}</b> starts. Go round the circle: say <b>one word or short clue</b> about the secret word. Then talk, accuse and vote
        for who you think {round.k > 1 ? `the ${round.k} imposters are` : 'the imposter is'}.
      </p>
      <div className="hd-chips" style={{ justifyContent: 'center' }}>
        {round.order.map((n, i) => <span key={n} className="hd-chip">{i + 1}. {n}</span>)}
      </div>
      {left != null && (
        <>
          <p className={`im-time ${left === 0 ? 'out' : ''}`}>{left === 0 ? "Time's up. Vote!" : mmss}</p>
          <div className="hd-actions" style={{ justifyContent: 'center' }}>
            <button className="hd-btn ghost" onClick={() => setEndAt((v) => Math.max(v, Date.now()) + 30000)}>+30s</button>
          </div>
        </>
      )}
      <p className="hd-small">{round.k} {round.k > 1 ? 'imposters are' : 'imposter is'} among you{s.mode === 'similar' ? ', and they have a close but different word' : ''}.</p>
      <button className="hd-btn" onClick={onReveal}>Voting done, reveal!</button>
    </div>
  )
}

// ---------- the reveal and score ----------
function Reveal({ round, s, onScore, scored, onAgain, onSetup, onResetScores }) {
  const imps = round.roles.filter((r) => r.imp).map((r) => r.name)
  const board = Object.entries(s.scores).sort((a, b) => b[1] - a[1])
  return (
    <div className="hd-reveal card">
      <p className="hd-small">The {imps.length > 1 ? 'imposters were' : 'imposter was'}</p>
      <h3 className="hd-big pop im-red">{imps.join(' and ')}</h3>
      <ul className="hd-facts">
        <li><b>Theme</b> {round.theme}</li>
        <li><b>Crew word</b> {round.word}</li>
        {s.mode === 'similar' && <li><b>Imposter word</b> {round.alt}</li>}
      </ul>
      {!scored ? (
        <>
          <p><b>What happened?</b> {s.mode === 'classic' ? 'If the imposter was caught, they still get one guess at the word.' : ''}</p>
          <div className="hd-actions" style={{ justifyContent: 'center' }}>
            <button className="hd-btn" onClick={() => onScore('crew')}>Crew caught them (+1 each)</button>
            <button className="hd-btn ghost" onClick={() => onScore('imp')}>Imposter got away (+2)</button>
          </div>
        </>
      ) : (
        <>
          {board.length > 0 && (
            <table className="im-board">
              <tbody>
                {board.map(([n, v]) => <tr key={n}><td>{n}</td><td>{v}</td></tr>)}
              </tbody>
            </table>
          )}
          <div className="hd-actions" style={{ justifyContent: 'center' }}>
            <button className="hd-btn" onClick={onAgain}>Next round</button>
            <button className="hd-btn ghost" onClick={onSetup}>Change setup</button>
            <button className="hd-btn ghost" onClick={onResetScores}>Reset scores</button>
          </div>
        </>
      )}
    </div>
  )
}

export default function Imposter() {
  const [s, setS] = useState(load)
  const [nameIn, setNameIn] = useState('')
  const [err, setErr] = useState('')
  const [round, setRound] = useState(null)
  const [scored, setScored] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(LS, JSON.stringify(s))
    } catch {
      /* private mode: still playable, just not remembered */
    }
  }, [s])
  const upd = (p) => setS((prev) => ({ ...prev, ...p }))

  const n = s.names.length
  const cap = maxImps(n)
  const addNames = (raw) => {
    const have = new Set(s.names.map((x) => x.toLowerCase()))
    const next = [...s.names]
    for (const part of raw.split(/[\n,;]+/)) {
      const nm = clean(part)
      if (nm && !have.has(nm.toLowerCase()) && next.length < MAX_PLAYERS) {
        have.add(nm.toLowerCase())
        next.push(nm)
      }
    }
    upd({ names: next })
    setNameIn('')
  }
  const toggleTheme = (id) => upd({ themes: s.themes.includes(id) ? s.themes.filter((t) => t !== id) : [...s.themes, id] })

  const start = (base = s) => {
    setErr('')
    if (base.names.length < 3) return setErr('You need at least 3 players.')
    if (base.mode === 'classic' && base.themes.includes('custom') && customWords(base).length < 3) return setErr('Add at least 3 of your own words, or untick that theme.')
    const r = deal(base)
    setRound(r)
    setScored(false)
    setS((prev) => ({ ...prev, recent: [...prev.recent, r.key].slice(-30) }))
  }
  const score = (who) => {
    const scores = { ...s.scores }
    for (const r of round.roles) {
      if (who === 'crew' && !r.imp) scores[r.name] = (scores[r.name] || 0) + 1
      if (who === 'imp' && r.imp) scores[r.name] = (scores[r.name] || 0) + 2
      scores[r.name] = scores[r.name] || 0
    }
    upd({ scores })
    setScored(true)
  }

  if (round?.stage === 'deal') {
    return (
      <div className="hd">
        <Deal
          key={round.idx}
          round={round}
          s={s}
          onNext={() => setRound((r) => (r.idx + 1 < r.roles.length ? { ...r, idx: r.idx + 1 } : { ...r, stage: 'play' }))}
          onQuit={() => setRound(null)}
        />
      </div>
    )
  }
  if (round?.stage === 'play') {
    return <div className="hd"><Play round={round} s={s} onReveal={() => setRound({ ...round, stage: 'reveal' })} /></div>
  }
  if (round?.stage === 'reveal') {
    return (
      <div className="hd">
        <Reveal
          round={round}
          s={s}
          scored={scored}
          onScore={score}
          onAgain={() => start()}
          onSetup={() => setRound(null)}
          onResetScores={() => upd({ scores: {} })}
        />
      </div>
    )
  }

  return (
    <div className="hd">
      <div className="page-head"><h2>Imposter</h2></div>
      <p className="hd-lead">
        Everyone gets the same secret word, except the imposter. Give clues, bluff, and vote them out. One device gets passed around, so there is
        nothing to install and nothing leaves your screen.
      </p>

      <section className="card hd-sec">
        <h3><span className="hd-n">1</span> Who is playing?</h3>
        <label className="hd-lab">
          Add names. Type one, or paste a list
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
          {s.names.map((x) => (
            <span key={x} className="hd-chip">
              {x}
              <button onClick={() => upd({ names: s.names.filter((y) => y !== x) })} aria-label={`Remove ${x}`}>×</button>
            </span>
          ))}
          {!n && <span className="hd-small">Add at least 3 players. Names are remembered for next time.</span>}
        </div>
      </section>

      <section className="card hd-sec">
        <h3><span className="hd-n">2</span> How many imposters?</h3>
        <div className="im-step">
          <button className="hd-btn ghost" disabled={s.random || s.imps <= 1} onClick={() => upd({ imps: s.imps - 1 })} aria-label="Fewer imposters">−</button>
          <b className="im-num">{s.random ? '?' : Math.min(s.imps, cap)}</b>
          <button className="hd-btn ghost" disabled={s.random || s.imps >= cap} onClick={() => upd({ imps: s.imps + 1 })} aria-label="More imposters">+</button>
          <label className="hd-check"><input type="checkbox" checked={s.random} onChange={(e) => upd({ random: e.target.checked })} /> Surprise me (random)</label>
        </div>
        <p className="hd-small">With {n || 'your'} players you can have up to {cap}. Two imposters works best from about 7 players.</p>
      </section>

      <section className="card hd-sec">
        <h3><span className="hd-n">3</span> Pick the style</h3>
        <div className="im-modes">
          <button className={`im-mode ${s.mode === 'classic' ? 'on' : ''}`} onClick={() => upd({ mode: 'classic' })}>
            <b>Classic</b>
            <span>Imposters know they are the imposter and only see the theme.</span>
          </button>
          <button className={`im-mode ${s.mode === 'similar' ? 'on' : ''}`} onClick={() => upd({ mode: 'similar' })}>
            <b>Similar word</b>
            <span>Imposters get a close but different word and do not know they are the imposter.</span>
          </button>
        </div>
        {s.mode === 'classic' ? (
          <>
            <h4>Themes (none ticked means all of them)</h4>
            <div className="hd-chips">
              {THEMES.map((t) => (
                <button key={t.id} className={`hd-chip pick ${s.themes.includes(t.id) ? 'on' : ''}`} onClick={() => toggleTheme(t.id)}>{t.icon} {t.name}</button>
              ))}
              <button className={`hd-chip pick ${s.themes.includes('custom') ? 'on' : ''}`} onClick={() => toggleTheme('custom')}>✏️ Your own words</button>
            </div>
            {s.themes.includes('custom') && (
              <label className="hd-lab">
                Your words, separated by commas (at least 3)
                <textarea rows={2} value={s.custom} onChange={(e) => upd({ custom: e.target.value.slice(0, 600) })} placeholder="e.g. our lecturer, group chat, the usual spot" />
              </label>
            )}
            <label className="hd-check big">
              <input type="checkbox" checked={s.hint} onChange={(e) => upd({ hint: e.target.checked })} /> Tell imposters the theme (turn off for hard mode)
            </label>
          </>
        ) : (
          <p className="hd-small">This style draws from its own list of close word pairs, like Laksa and Mee soto, so themes are picked for you.</p>
        )}
      </section>

      <section className="card hd-sec">
        <h3><span className="hd-n">4</span> Discussion timer</h3>
        <div className="hd-chips">
          {[0, 1, 2, 3, 5].map((m) => (
            <button key={m} className={`hd-chip pick ${s.mins === m ? 'on' : ''}`} onClick={() => upd({ mins: m })}>{m ? `${m} min` : 'No timer'}</button>
          ))}
        </div>
      </section>

      <section className="card hd-sec hd-go">
        <h3>Ready?</h3>
        {err && <p className="hd-err" role="alert">{err}</p>}
        <button className="hd-btn big" onClick={() => start()}>Deal the roles</button>
        {Object.keys(s.scores).length > 0 && (
          <p className="hd-small">Scores from your last game are kept. <button className="im-link" onClick={() => upd({ scores: {} })}>Reset scores</button></p>
        )}
      </section>
    </div>
  )
}
