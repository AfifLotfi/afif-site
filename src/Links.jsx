import PageHead from './Music'
import { links } from './data'

// Original little icons, drawn for this site. They hint at each place without copying its logo.
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ICONS = {
  // code brackets
  code: (
    <>
      <path d="M8 7l-5 5 5 5" />
      <path d="M16 7l5 5-5 5" />
      <path d="M13.5 5l-3 14" />
    </>
  ),
  // briefcase
  case: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M3 13h18" />
      <path d="M11 13h2v2h-2z" />
    </>
  ),
  // camera
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  // phone showing a video
  phone: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M10.5 9l4 3-4 3z" fill="currentColor" />
      <path d="M11 19h2" />
    </>
  ),
  // speech bubble
  chat: (
    <>
      <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M8 10h8" />
      <path d="M8 13h5" />
    </>
  ),
  // headphones
  phones: (
    <>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor" />
      <rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor" />
    </>
  ),
  // envelope
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 7 9-7" />
    </>
  ),
  // little tree
  tree: (
    <>
      <path d="M12 3l-5 7h3l-4 6h12l-4-6h3z" />
      <path d="M12 16v5" />
    </>
  ),
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" {...S}>
      {ICONS[name]}
    </svg>
  )
}

// Two crossing strips of tape, each word on a different colour. They slide in opposite directions.
const TAPE_COLOURS = ['#ffd23f', '#ff8fab', '#8ce99a', '#74c0fc', '#d0bfff']

function Tape({ words, back }) {
  const row = Array.from({ length: 12 }, (_, i) => words[i % words.length])
  return (
    <div className={`tape ${back ? 'back' : ''}`}>
      <div className="tape-run">
        {[0, 1].map((k) => (
          <span key={k} className="tape-set">
            {row.map((w, i) => (
              <b key={i} style={{ background: TAPE_COLOURS[(i + (back ? 2 : 0)) % TAPE_COLOURS.length] }}>
                {w} <i>✦</i>
              </b>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Links() {
  return (
    <section id="links" className="page-section">
      <PageHead title="Let's connect" />
      <p className="lead">Come say hi, follow along, or just see what I get up to. Pick a place.</p>
      <div className="tapes" aria-hidden="true">
        <Tape words={['say hi', 'come hang', 'follow along', 'let\'s chat']} />
        <Tape words={['collab?', 'dm me', 'new here?', 'hello!']} back />
      </div>
      <div className="link-wall">
        {links.map((l, i) => (
          <a
            key={l.label}
            className="link-tile"
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            style={{ '--tint': l.color, '--r': `${[-1.5, 1, -0.5, 1.5][i % 4]}deg`, '--d': `${i * 60}ms` }}
          >
            <span className="link-ico"><Icon name={l.icon} /></span>
            <span className="link-text">
              <strong>{l.label}</strong>
              <small>{l.handle}</small>
            </span>
            <span className="link-go" aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  )
}
