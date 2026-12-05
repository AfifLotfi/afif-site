import { useSyncExternalStore } from 'react'
import Hadiah from './Hadiah'
import Imposter from './Imposter'

// The "party" tab: small games and tools to use with friends. Each one lives at its own address,
// so a link like #/hadiah/... keeps working and still lights up this tab.
const GAMES = [
  { id: 'imposter', icon: '🕵️', title: 'Imposter', blurb: 'Everyone knows the secret word except the imposters. Bluff, clue and vote. Pass one device around.' },
  { id: 'hadiah', icon: '🎁', title: 'Hadiah Rahsia', blurb: 'A halal-friendly secret gift draw. Rules, wishes and private links, no sign-in needed.' },
]

export default function Party() {
  const hash = useSyncExternalStore(
    (cb) => (window.addEventListener('hashchange', cb), () => window.removeEventListener('hashchange', cb)),
    () => location.hash,
  )
  const sec = hash.replace(/^#\/?/, '').split('/')[0]
  if (sec === 'hadiah' || sec === 'imposter') {
    return (
      <>
        <p className="hd-back"><a href="#/party">← all party games</a></p>
        {sec === 'hadiah' ? <Hadiah /> : <Imposter />}
      </>
    )
  }
  return (
    <div className="hd">
      <div className="page-head"><h2>Party</h2></div>
      <p className="hd-lead">Little things to play and plan with friends. No accounts, no ads, nothing is stored on a server.</p>
      <div className="party-grid">
        {GAMES.map((g) => (
          <a key={g.id} href={`#/${g.id}`} className="card party-card">
            <span className="party-ico" aria-hidden="true">{g.icon}</span>
            <h3>{g.title}</h3>
            <p>{g.blurb}</p>
            <span className="hd-btn">Open</span>
          </a>
        ))}
      </div>
    </div>
  )
}
