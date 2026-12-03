import { useEffect, useState } from 'react'
import { music } from './data'

// ---------- music card ----------

function Equaliser({ live }) {
  return (
    <span className={`eq ${live ? 'live' : ''}`} aria-hidden="true">
      <i /><i /><i /><i /><i />
    </span>
  )
}

export function NowPlaying() {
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


// A small "music" chip. Tap it to open the vinyl player, tap again to put it away.
export default function MusicToggle() {
  const [open, setOpen] = useState(false)
  return (
    <div className="music-toggle">
      <button className={`music-chip ${open ? 'on' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="vinyl tiny" aria-hidden="true"><span /></span> {open ? 'hide music' : 'music'}
      </button>
      {open && <NowPlaying />}
    </div>
  )
}
