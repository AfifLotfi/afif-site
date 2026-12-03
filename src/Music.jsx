import { useEffect, useRef, useState } from 'react'
import { music } from './data'

// The music chip. Each page has its own Spotify playlists (see music.playlists in data.js).
// Tap the chip to open the player as a floating popover, so nothing on the page moves. Tap it again, press
// Escape or tap elsewhere to hide it. Once opened the player stays loaded, so the music keeps going.
const part = (uri, n) => uri.split(':')[n]

function MusicPlayer({ mood }) {
  const lists = music.playlists[mood] ?? []
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [i, setI] = useState(0)
  const ref = useRef(null)
  const cur = lists[i] ?? null

  useEffect(() => {
    if (!open) return
    const away = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const toggle = () => {
    setOpen((o) => !o)
    setLoaded(true)
  }

  return (
    <div className="music-toggle" ref={ref}>
      <button className={`music-chip ${open ? 'on' : ''}`} onClick={toggle} aria-expanded={open}>
        <span className="vinyl tiny" aria-hidden="true"><span /></span> music
      </button>
      {loaded && (
        <div className={`card player-pop ${open ? '' : 'away'}`} aria-hidden={!open}>
          {lists.length > 1 && (
            <div className="pl-tabs" role="tablist" aria-label="Playlists">
              {lists.map((l, n) => (
                <button key={l.uri} role="tab" aria-selected={n === i} className={n === i ? 'on' : ''} onClick={() => setI(n)}>
                  {l.name}
                </button>
              ))}
            </div>
          )}
          {cur ? (
            <iframe
              key={cur.uri}
              title={`${cur.name} on Spotify`}
              src={`https://open.spotify.com/embed/${part(cur.uri, 1)}/${part(cur.uri, 2)}?utm_source=generator&theme=0`}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          ) : null}
          {cur ? (
            <a className="pl-open" href={`https://open.spotify.com/${part(cur.uri, 1)}/${part(cur.uri, 2)}`} target="_blank" rel="noopener noreferrer">
              Open in Spotify ↗
            </a>
          ) : (
            <a className="mini open" href={music.spotify} target="_blank" rel="noopener noreferrer">
              Open Spotify
            </a>
          )}
        </div>
      )}
    </div>
  )
}

// The heading row at the top of every page except Home: the title on the left, the music chip on the right.
export default function PageHead({ title, mood }) {
  return (
    <div className="page-head">
      <h2>{title}</h2>
      <MusicPlayer mood={mood} />
    </div>
  )
}
