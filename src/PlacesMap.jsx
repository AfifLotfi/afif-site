import { useEffect, useRef, useState } from 'react'
import { places, stages } from './data'

// The "Where it happened" map on Home: real map tiles (OpenStreetMap) with one pin per place from the timeline.
// Leaflet is only loaded once the section scrolls into view, so it does not slow the first paint.
const colourOf = (p) => stages.find((s) => s.id === p.stage)?.look.platform ?? '#ffd23f'
// the timeline path, in order (the mosque is ongoing, so it is not on the path)
const PATH = ['iman', 'anchor', 'greendale', 'tp', 'tekong', 'kranji', 'sit']

function openEntry(p) {
  const el = document.getElementById(p.stage === 'community' ? 'community' : `stage-${p.stage}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  // a data attribute, because React rewrites the class list of timeline entries as you scroll
  el.dataset.flash = '1'
  setTimeout(() => delete el.dataset.flash, 1600)
}

export default function PlacesMap() {
  const [sel, setSel] = useState(places[0].id)
  const [show, setShow] = useState(false)
  const wrap = useRef(null)
  const box = useRef(null)
  const api = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShow(true), io.disconnect()), { rootMargin: '300px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!show) return
    let map
    let dead = false
    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([mod]) => {
      if (dead || !box.current) return
      const L = mod.default ?? mod
      map = L.map(box.current, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomControl: true, attributionControl: true })
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map)
      map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [36, 36] })
      L.polyline(PATH.map((id) => places.find((p) => p.id === id)).map((p) => [p.lat, p.lng]), { color: '#6f6f6f', weight: 3, dashArray: '2 8', opacity: 0.95 }).addTo(map)
      const markers = {}
      places.forEach((p, i) => {
        const icon = L.divIcon({
          className: 'pin-wrap',
          html: `<span class="pin" style="--pc:${colourOf(p)}">${i + 1}</span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        })
        const m = L.marker([p.lat, p.lng], { icon, title: p.name, keyboard: true }).addTo(map)
        m.on('click', () => {
          setSel(p.id)
          map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 14), { duration: 0.6 })
        })
        markers[p.id] = m
      })
      api.current = { map, markers, L }
      setTimeout(() => map.invalidateSize(), 200)
    })
    return () => {
      dead = true
      map?.remove()
      api.current = null
    }
  }, [show])

  // highlight the chosen pin
  useEffect(() => {
    const a = api.current
    if (!a) return
    Object.entries(a.markers).forEach(([id, m]) => m.getElement()?.classList.toggle('sel', id === sel))
  })

  const cur = places.find((p) => p.id === sel)
  const pick = (p) => {
    setSel(p.id)
    const m = api.current?.map
    // zoom in far enough that neighbouring pins (Tampines, Punggol, Sengkang) separate
    m?.flyTo([p.lat, p.lng], Math.max(m.getZoom(), 14), { duration: 0.6 })
  }
  const showAll = () => {
    const a = api.current
    a?.map.flyToBounds(a.L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [36, 36], duration: 0.6 })
  }

  return (
    <section id="map" ref={wrap}>
      <h2>Where it happened</h2>
      <p className="map-lead">The places behind the timeline. Tap a pin or a name, then jump to its chapter.</p>
      <div className="map-grid">
        <ol className="place-list">
          {places.map((p, i) => (
            <li key={p.id}>
              <button className={sel === p.id ? 'on' : ''} onClick={() => pick(p)}>
                <span className="pin small" style={{ '--pc': colourOf(p) }}>{i + 1}</span>
                <span>
                  <b>{p.name}</b>
                  <small>{p.years}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="map-main">
          <div className="map-wrap">
            <div className="map-box" ref={box} role="region" aria-label="Map of the places in my timeline" />
            <button className="map-all" onClick={showAll}>Show all</button>
          </div>
          <div className="card place-card" key={cur.id}>
            <span className="years">{cur.kind} · {cur.years}</span>
            <h3>{cur.name}</h3>
            <p>{cur.note}</p>
            <button className="add" onClick={() => openEntry(cur)}>See it in the timeline</button>
          </div>
        </div>
      </div>
    </section>
  )
}
