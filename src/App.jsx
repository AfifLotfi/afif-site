import { useCallback, useEffect, useRef, useState } from 'react'
import { profile, stages, featuredProject, sideProjects, schoolWork, community, notes } from './data'
import Character3D from './Character3D'
import Arcade from './Arcade'
import KitShop from './KitShop'
import Links from './Links'
import Party from './Party'
import PageHead from './Music'
import PlacesMap from './PlacesMap'
import Terminal from './Terminal'
import Eggs from './Eggs'
import Pets from './Pets'
import MoonSplit from './MoonSplit'

function useTypewriter(words, speed = 70, pause = 1400) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[i % words.length]
    const done = !deleting && text === word
    const empty = deleting && text === ''
    const delay = done ? pause : deleting ? speed / 2 : speed

    const t = setTimeout(() => {
      if (done) setDeleting(true)
      else if (empty) {
        setDeleting(false)
        setI((n) => n + 1)
      } else {
        setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1))
      }
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, i, words, speed, pause])

  return text
}

const PURPLE = 4

function Hero() {
  const typed = useTypewriter(profile.taglines)
  const [ci, setCi] = useState(0)
  const [egg, setEgg] = useState(false)
  const endEgg = useCallback(() => setEgg(false), [])

  useEffect(() => {
    const id = setInterval(() => setCi((n) => (n + 1) % 5), 2500)
    return () => clearInterval(id)
  }, [])

  const purple = ci === PURPLE
  const poke = () => {
    if (purple && !egg) setEgg(true)
  }

  return (
    <header className="hero">
      <span className="wip">🚧 work in progress</span>
      <h1>
        Hey, I'm{' '}
        <span
          className="hl"
          data-c={ci}
          onClick={poke}
          onKeyDown={(e) => e.key === 'Enter' && poke()}
          role={purple ? 'button' : undefined}
          tabIndex={purple ? 0 : -1}
        >
          {profile.name}
          {purple && <span className="spark">✦</span>}
        </span>
      </h1>
      {egg && <MoonSplit onDone={endEgg} />}
      <p className="typed">
        {typed}
        <span className="caret" />
      </p>
      <p className="hint">Scroll down to watch me grow up ↓</p>
    </header>
  )
}

// Easter egg: tap a polaroid and it flips over to show a handwritten back.
function Polaroid({ src, alt, r, back }) {
  const [flipped, setFlipped] = useState(false)
  const flip = () => setFlipped((f) => !f)
  return (
    <figure
      className={`polaroid ${flipped ? 'is-flipped' : ''}`}
      style={{ '--r': r }}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={flip}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip())}
    >
      <div className="flip-inner">
        <div className="face front">
          <img src={src} alt={alt} loading="lazy" />
        </div>
        <div className="face back" aria-hidden={!flipped}>
          <span className="hand big">{back.title}</span>
          {back.line && <span className="hand">{back.line}</span>}
          {back.note && <span className="hand tiny">{back.note}</span>}
        </div>
      </div>
    </figure>
  )
}

function Photo({ stage }) {
  if (stage.photos?.length) {
    return (
      <div className="polaroids">
        {stage.photos.map((src, i) => (
          <Polaroid
            key={src}
            src={src}
            alt={`${stage.title}, photo ${i + 1}`}
            r={`${i % 2 ? 2 : -2}deg`}
            back={{ title: stage.title, line: stage.years, note: `${i + 1} of ${stage.photos.length}` }}
          />
        ))}
      </div>
    )
  }
  return <div className="photo-slot">📷 photo goes here</div>
}

function Story() {
  const [active, setActive] = useState(0)
  const refs = useRef([])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.idx))
        })
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 },
    )
    refs.current.forEach((el) => el && obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section id="story" className="story">
      <h2>Timeline</h2>
      <div className="life">
        <Character3D stages={stages} index={active} />
        <ol className="timeline">
          {stages.map((s, idx) => (
            <li
              key={s.id}
              id={`stage-${s.id}`}
              data-idx={idx}
              ref={(el) => (refs.current[idx] = el)}
              className={`stage ${active === idx ? 'on' : ''}`}
            >
              <span className="node" aria-hidden="true" />
              <div className="card">
                <span className="years">{s.years}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.extras && (
                  <ul className="extras">
                    {s.extras.map((x) => (
                      <li key={x.text}>
                        <b>{x.tag}</b> {x.text}
                      </li>
                    ))}
                  </ul>
                )}
                <Photo stage={s} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Community() {
  return (
    <section id="community">
      <h2>Community</h2>
      <div className="grid">
        {community.map((c, idx) => (
          <article className="card community" key={c.id} style={{ '--c': c.color, '--r': `${idx % 2 ? 1 : -1}deg` }}>
            <h3>{c.title}</h3>
            <p className="where">{c.where}</p>
            <p>{c.blurb}</p>
            <ol className="roles">
              {c.roles.map((r) => (
                <li key={r.what}>
                  <b>{r.when}</b> {r.what}
                </li>
              ))}
            </ol>
            {c.extra && <p>{c.extra}</p>}
            {c.photos.length > 0 && (
              <div className="polaroids">
                {c.photos.map((src, i) => (
                  <Polaroid
                    key={src}
                    src={src}
                    alt={`${c.title}, photo ${i + 1}`}
                    r={`${i % 2 ? 2 : -2}deg`}
                    back={{ title: c.title, line: c.years, note: `${i + 1} of ${c.photos.length}` }}
                  />
                ))}
              </div>
            )}
            {c.ig && (
              <a className="ig-btn" href={c.ig.url} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
                </svg>
                <span>Follow {c.ig.handle}</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

function Featured() {
  const f = featuredProject
  return (
    <article className="card featured">
      <div className="award">🏆 {f.award}</div>
      <h3>{f.title}</h3>
      <p className="where">{f.where}</p>
      <p>{f.blurb}</p>
      <p>{f.helps}</p>
      <figure className="team-photo">
        <img src={f.team.src} alt={f.team.alt} loading="lazy" />
        <figcaption>{f.team.caption}</figcaption>
      </figure>
      <div className="featured-cols">
        <div>
          <h4>The story</h4>
          <ol className="path">
            {f.path.map((s) => (
              <li key={s.year}>
                <b>{s.year}</b> {s.text}
              </li>
            ))}
          </ol>
          <h4>Key features</h4>
          <ul className="role">
            {f.features.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h4>My part</h4>
          <ul className="role">
            {f.role.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <div className="polaroids feat-polaroids">
          {f.photos.map((ph, i) => (
            <Polaroid
              key={ph.src}
              src={ph.src}
              alt={ph.alt}
              r={`${i % 2 ? 2 : -2}deg`}
              back={{ title: 'ARTSIC 2023', line: 'Merit Award, Design Category', note: f.title }}
            />
          ))}
        </div>
      </div>
      <div className="tags">
        {f.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {f.link && (
        <a className="featured-link" href={f.link.href} target="_blank" rel="noreferrer">
          {f.link.label} →
        </a>
      )}
    </article>
  )
}

function Projects() {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <Featured />
      <h3 className="sub">On the side</h3>
      <div className="grid">
        {sideProjects.map((p, idx) => {
          const Tag = p.href ? 'a' : 'div'
          return (
            <Tag
              className="card project"
              key={p.title}
              href={p.href || undefined}
              style={{ '--c': p.color, '--r': `${idx % 2 ? 1 : -1}deg` }}
              target={p.href ? '_blank' : undefined}
              rel="noreferrer"
            >
              <h3>{p.title}</h3>
              <p>{p.blurb}</p>
              <div className="tags">
                {p.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </Tag>
          )
        })}
      </div>
      <details className="school">
        <summary>School Projects</summary>
        <ul>
          {schoolWork.map((s) => (
            <li key={s.title}>
              <b>{s.title}</b> <span>{s.what}</span> <em>{s.tags}</em>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}

function Notes() {
  const [open, setOpen] = useState(0)
  return (
    <section id="notes" className="page-section">
      <PageHead title="Notes" mood="notes" />
      <div className="notes">
        {notes.map((n, idx) => (
          <article className={`card note ${open === idx ? 'open' : ''}`} key={n.title}>
            <button onClick={() => setOpen(open === idx ? -1 : idx)} aria-expanded={open === idx}>
              <span className="date">{n.date}</span>
              <span className="title">{n.title}</span>
              <span className="plus">{open === idx ? '−' : '+'}</span>
            </button>
            {open === idx && <p>{n.body}</p>}
          </article>
        ))}
      </div>
    </section>
  )
}

const YEAR = new Date().getFullYear()

const TABS = [
  ['', 'home'],
  ['arcade', 'arcade'],
  ['kits', 'kit room'],
  ['notes', 'notes'],
  ['party', 'party'],
  ['links', 'links'],
]

const tabFromHash = () => {
  const h = window.location.hash.replace(/^#\/?/, '').split('/')[0]
  if (h === 'hadiah' || h === 'imposter') return 'party'
  return TABS.some(([id]) => id === h) ? h : ''
}

// The main bar: always on screen, one tab per page, with the theme switch tucked in at the end.
function TopNav({ tab, go, dark, toggle }) {
  const barRef = useRef(null)

  // Tell the rest of the page how tall the bar is, so the sticky character and anchor jumps clear it.
  useEffect(() => {
    const root = document.documentElement
    const bar = barRef.current
    const apply = () => root.style.setProperty('--nav-h', `${bar.offsetHeight}px`)
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(bar)
    return () => ro.disconnect()
  }, [])

  return (
    <nav className="topbar" ref={barRef} aria-label="Main navigation">
      <div className="bar-row">
        <a
          href="#/"
          className="brand"
          title={tab === '' ? 'Back to the top' : 'Back home'}
          onClick={(e) => {
            e.preventDefault()
            if (tab === '') window.scrollTo({ top: 0, behavior: 'smooth' })
            else go('')
          }}
        >
          &apos;Afif
        </a>
        <div className="bar-links" role="tablist">
          {TABS.map(([id, label]) => (
            <a
              key={id}
              href={`#/${id}`}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'on' : ''}
              onClick={(e) => (e.preventDefault(), go(id))}
            >
              {label}
            </a>
          ))}
        </div>
        <button className="theme" onClick={toggle} aria-label="Toggle theme">
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
    </nav>
  )
}

function Professional() {
  return (
    <>
      <Hero />
      <Story />
      <PlacesMap />
      <Community />
      <Projects />
    </>
  )
}

export default function App() {
  const [dark, setDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  )
  const [tab, setTab] = useState(tabFromHash)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // every tab opens at the top
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
    root.style.scrollBehavior = prev
  }, [tab])

  const go = useCallback((id) => {
    window.location.hash = id ? `#/${id}` : '#/'
  }, [])

  return (
    <>
      <TopNav tab={tab} go={go} dark={dark} toggle={() => setDark((d) => !d)} />
      <main className="wide">
        <div className="page" key={tab}>
          {tab === '' && <Professional />}
          {tab === 'arcade' && <Arcade />}
          {tab === 'kits' && <KitShop />}
          {tab === 'notes' && <Notes />}
          {tab === 'party' && <Party />}
          {tab === 'links' && <Links />}
        </div>
      </main>
      <footer className="site-foot">
        Made by &apos;Afif, mostly for fun. {YEAR}
        <span className="term-hint"> · press <kbd>/</kbd> for the terminal</span>
      </footer>
      <Eggs />
      <Pets owlOk={tab !== ''} />
      <Terminal tab={tab} go={go} dark={dark} setDark={setDark} />
    </>
  )
}
