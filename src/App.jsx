import { useCallback, useEffect, useRef, useState } from 'react'
import { profile, stages, featuredProject, sideProjects, schoolWork, community, notes, links } from './data'
import Character3D from './Character3D'
import Arcade from './Arcade'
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
      <nav className="chips">
        <a href="#story">my story</a>
        <a href="#community">community</a>
        <a href="#arcade">arcade</a>
        <a href="#projects">projects</a>
        <a href="#notes">notes</a>
        <a href="#links">say hi</a>
      </nav>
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
      <h2>My story so far</h2>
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
    <section id="notes">
      <h2>Notes</h2>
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

function Links() {
  return (
    <section id="links">
      <h2>Say hi</h2>
      <div className="links">
        {links.map((l) => (
          <a
            key={l.label}
            className="card link"
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
          >
            <span className="emoji">{l.emoji}</span>
            <strong>{l.label}</strong>
            <small>{l.handle}</small>
          </a>
        ))}
      </div>
    </section>
  )
}

const YEAR = new Date().getFullYear()

const NAV_SECTIONS = [
  ['story', 'my story'],
  ['community', 'community'],
  ['arcade', 'arcade'],
  ['projects', 'projects'],
  ['notes', 'notes'],
  ['links', 'say hi'],
]
const STAGE_LABELS = { baby: 'Baby', kindergarten: 'Kinder', primary: 'Primary', secondary: 'Secondary', poly: 'Poly', ns: 'NS', uni: 'Uni' }

// Sticky bar that slides in after the hero: jump between sections, and between life stages while in the story.
function TopNav() {
  const [show, setShow] = useState(false)
  const [section, setSection] = useState('')
  const [stageIdx, setStageIdx] = useState(0)
  const barRef = useRef(null)
  const stageRowRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Tell the rest of the page how tall the bar is, so the sticky character and anchor jumps clear it.
  useEffect(() => {
    const root = document.documentElement
    const bar = barRef.current
    if (!bar) return
    const apply = () => root.style.setProperty('--nav-h', show ? `${bar.offsetHeight}px` : '0px')
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(bar)
    return () => ro.disconnect()
  }, [show])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSection(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 },
    )
    NAV_SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    const stageObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setStageIdx(Number(e.target.dataset.idx))),
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 },
    )
    document.querySelectorAll('.stage').forEach((el) => stageObs.observe(el))
    return () => {
      obs.disconnect()
      stageObs.disconnect()
    }
  }, [])

  // Keep the active stage chip visible inside the scrollable row on small screens.
  useEffect(() => {
    const row = stageRowRef.current
    const chip = row?.children[stageIdx]
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' })
  }, [stageIdx, section])

  const goStage = (e, id) => {
    e.preventDefault()
    document.getElementById(`stage-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  return (
    <nav className={`topbar ${show ? 'show' : ''}`} ref={barRef} aria-label="Quick navigation" aria-hidden={!show}>
      <div className="bar-row">
        <a
          href="#top"
          className="brand"
          tabIndex={show ? 0 : -1}
          onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: 'smooth' }))}
        >
          &apos;Afif
        </a>
        <div className="bar-links">
          {NAV_SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} tabIndex={show ? 0 : -1} className={section === id ? 'on' : ''}>
              {label}
            </a>
          ))}
        </div>
      </div>
      {section === 'story' && (
        <div className="bar-row stages" ref={stageRowRef}>
          {stages.map((s, i) => (
            <a
              key={s.id}
              href={`#stage-${s.id}`}
              tabIndex={show ? 0 : -1}
              className={stageIdx === i ? 'on' : ''}
              onClick={(e) => goStage(e, s.id)}
            >
              {STAGE_LABELS[s.id] ?? s.title}
            </a>
          ))}
        </div>
      )}
    </nav>
  )
}

export default function App() {
  const [dark, setDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  )
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  return (
    <>
      <button className="theme" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
        {dark ? '☀️' : '🌙'}
      </button>
      <TopNav />
      <main className="wide">
        <Hero />
        <Story />
        <Community />
        <Arcade />
        <Projects />
        <Notes />
        <Links />
      </main>
      <footer>Made by &apos;Afif, mostly for fun. {YEAR}</footer>
    </>
  )
}
