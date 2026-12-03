import { useEffect, useRef, useState } from 'react'
import { music } from './data'
import { PLAY_EVENT } from './musicBus'

// The music chip. Each page has its own Spotify playlists (see music.playlists in data.js).
// Tap the chip to open the player as a floating popover, so nothing on the page moves. Tap it again, press
// Escape or tap elsewhere to hide it. Once opened the player stays loaded, so the music keeps going.
// Other parts of a page can ask it to play something with playOnPage (musicBus.js), for example the Man City
// filter in the kit room. That call should come straight from a tap, because browsers only allow sound after one.


let apiPromise
const loadApi = () => {
  apiPromise ??= new Promise((resolve) => {
    if (window.SpotifyIframeApi) return resolve(window.SpotifyIframeApi)
    window.onSpotifyIframeApiReady = (api) => {
      window.SpotifyIframeApi = api
      resolve(api)
    }
    const s = document.createElement('script')
    s.src = 'https://open.spotify.com/embed/iframe-api/v1'
    s.async = true
    s.onerror = () => resolve(null)
    document.body.appendChild(s)
    setTimeout(() => resolve(window.SpotifyIframeApi ?? null), 8000)
  })
  return apiPromise
}

const embedUrl = (uri) => `https://open.spotify.com/embed/${uri.split(':')[1]}/${uri.split(':')[2]}?utm_source=generator&theme=0`
const openUrl = (uri) => `https://open.spotify.com/${uri.split(':')[1]}/${uri.split(':')[2]}`

function MusicPlayer({ mood }) {
  const lists = music.playlists[mood] ?? []
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [i, setI] = useState(0)
  const [api, setApi] = useState(undefined) // undefined while loading, null if Spotify's script could not load
  const ref = useRef(null)
  const host = useRef(null)
  const ctl = useRef(null)
  const want = useRef(false)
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

  useEffect(() => {
    if (!loaded) return
    let live = true
    loadApi().then((a) => live && setApi(a))
    return () => {
      live = false
    }
  }, [loaded])

  // Create Spotify's controller once, then just point it at other playlists.
  useEffect(() => {
    if (!api || !cur || !host.current || ctl.current) return
    ctl.current = 'pending'
    api.createController(host.current, { uri: cur.uri, width: '100%', height: 352 }, (c) => {
      ctl.current = c
      c.addListener('ready', () => {
        if (want.current) {
          want.current = false
          c.play()
        }
      })
    })
  }, [api, cur])

  useEffect(() => {
    const c = ctl.current
    if (!c || c === 'pending' || !cur) return
    c.loadUri(cur.uri)
    if (want.current) {
      want.current = false
      c.play()
    }
  }, [i]) // eslint-disable-line

  useEffect(() => {
    const on = (e) => {
      if (e.detail.mood !== mood) return
      const n = lists.findIndex((l) => l.uri === e.detail.uri)
      if (n < 0) return
      want.current = true
      setLoaded(true)
      setOpen(true)
      setI(n)
    }
    window.addEventListener(PLAY_EVENT, on)
    return () => window.removeEventListener(PLAY_EVENT, on)
  }, [mood]) // eslint-disable-line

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
          {cur && api !== null && (
            <div className="embed-wrap">
              <div ref={host} />
            </div>
          )}
          {cur && api === null && (
            <iframe
              key={cur.uri}
              title={`${cur.name} on Spotify`}
              src={embedUrl(cur.uri)}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
          {cur ? (
            <a className="pl-open" href={openUrl(cur.uri)} target="_blank" rel="noopener noreferrer">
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
