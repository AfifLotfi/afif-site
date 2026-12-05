import { useCallback, useEffect, useRef, useState } from 'react'
import { profile, links, kits, places, sideProjects, featuredProject, schoolWork, notes } from './data'

// A mini terminal. Press / (on a computer) to open it, Esc to close. It is pure fun: every command is local,
// nothing is sent anywhere. Add a command by adding an entry to COMMANDS below.
const PAGES = [
  ['home', ''],
  ['arcade', 'arcade'],
  ['kits', 'kits'],
  ['notes', 'notes'],
  ['party', 'party'],
  ['hadiah', 'hadiah'],
  ['imposter', 'imposter'],
  ['links', 'links'],
]
const GAME_IDS = ['floorball', 'basketball', 'football', 'silat', 'tictactoe']
const pageId = (name) => {
  const n = (name || '').toLowerCase().replace(/^~?\/?/, '').replace(/\/$/, '')
  if (n === '' || n === '~' || n === '..' || n === 'home') return ''
  if (n === 'gift' || n === 'gifts' || n === 'draw' || n === 'gift-draw') return 'hadiah'
  if (n === 'kit' || n === 'kitroom' || n === 'kit-room' || n === 'kit room') return 'kits'
  return PAGES.some(([, id]) => id === n) ? n : null
}
const out = (t, href) => ({ k: 'out', t, href })
const err = (t) => ({ k: 'err', t })

const JOKES = {
  sudo: [err("afif is not in the sudoers file. This incident will be reported.")],
  vim: [out("You can leave vim, but not in this terminal. Esc is already taken, it closes this window.")],
  'rm -rf /': [err("Nice try. The cat is watching.")],
  'rm -rf': [err("Nice try. The cat is watching.")],
  ping: [out('PONG. 0% packet loss, 100% vibes.')],
  hello: [out('Assalamualaikum! Type help to see what I can do.')],
  hi: [out('Hey! Type help to see what I can do.')],
  coffee: [out('Error 418: I am a teapot. (Teh tarik works too.)')],
  exit: null,
}

export default function Terminal({ tab, go, dark, setDark }) {
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState(() => [out('afif-site terminal. Type help. Esc closes it.')])
  const [val, setVal] = useState('')
  const [hist, setHist] = useState([])
  const hi = useRef(-1)
  const inp = useRef(null)
  const body = useRef(null)
  const cwd = tab ? `~/${tab}` : '~'

  const print = useCallback((...ls) => setLines((l) => [...l, ...ls.flat()]), [])

  // open with /, but never while typing somewhere
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const el = e.target
      if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      e.preventDefault() // also stops Firefox opening its quick find
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) inp.current?.focus()
  }, [open])

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight })
  }, [lines, open])

  const COMMANDS = {
    help: () => [
      out('Commands:'),
      out('  ls [pages|games|kits|places|notes]   list things'),
      out('  cd <page>                            go to a page (home, arcade, kits, notes, party, hadiah, imposter, links)'),
      out('  play <game>                          start a game (floorball, basketball, football, silat, tictactoe)'),
      out('  open <name>                          open a link (github, linkedin, instagram ...)'),
      out('  links, projects                      what I am up to online'),
      out('  theme [dark|light]                   switch the theme'),
      out('  whoami, neofetch                     about me, in terminal style'),
      out('  meow, owl                            call the cat rain, or the owl'),
      out('  clear, history, exit                 housekeeping'),
      out('Tab completes, the arrow keys walk through your history.'),
    ],
    ls: ([what]) => {
      const w = (what || 'pages').toLowerCase()
      if (w === 'pages' || w === '.') return [out(PAGES.map(([n]) => `${n}/`).join('  '))]
      if (w === 'games') return [out(GAME_IDS.join('  '))]
      if (w === 'kits') return kits.map((k) => out(`  ${k.name}`))
      if (w === 'places') return places.map((p) => out(`  ${p.name} (${p.years})`))
      if (w === 'notes') return notes.map((n) => out(`  ${n.date}  ${n.title}`))
      return [err(`ls: cannot list '${what}'. Try pages, games, kits, places or notes.`)]
    },
    cd: ([where]) => {
      const id = pageId(where)
      if (id === null) return [err(`cd: no such page: ${where}. Pages: ${PAGES.map(([n]) => n).join(', ')}`)]
      go(id)
      return []
    },
    play: ([game], close) => {
      const g = (game || '').toLowerCase().replace(/[-\s]/g, '')
      const id = g === 'tictactoe' || g === 'ttt' ? 'tictactoe' : g
      if (!GAME_IDS.includes(id)) return [err(`play: unknown game '${game ?? ''}'. Games: ${GAME_IDS.join(', ')}`)]
      window.afifPlay = id
      if (tab === 'arcade') window.dispatchEvent(new CustomEvent('afif-play', { detail: id }))
      else go('arcade')
      close()
      return []
    },
    open: ([name]) => {
      const n = (name || '').toLowerCase()
      const l = links.find((x) => x.label.toLowerCase() === n)
      if (!l) return [err(`open: no link called '${name ?? ''}'. Try: ${links.map((x) => x.label.toLowerCase()).join(', ')}`)]
      window.open(l.href, '_blank', 'noopener,noreferrer')
      return [out(`Opening ${l.label}...`)]
    },
    links: () => links.map((l) => out(`  ${l.label.padEnd(10)} ${l.handle}`, l.href)),
    projects: () => [featuredProject, ...sideProjects, ...schoolWork].map((p) => out(`  ${p.title}`)),
    theme: ([which]) => {
      const w = (which || '').toLowerCase()
      const next = w === 'dark' ? true : w === 'light' ? false : !dark
      setDark(next)
      return [out(`Theme set to ${next ? 'dark' : 'light'}.`)]
    },
    whoami: () => [out(`afif. ${profile.taglines[Math.floor(Math.random() * profile.taglines.length)]}.`)],
    neofetch: () => [
      out("afif@site"),
      out('---------'),
      out('Role     Computing Science @ SIT (joint degree with Glasgow)'),
      out('Sports   floorball (P3 to poly), football, basketball, silat'),
      out('Club     Manchester City'),
      out('Site     React, Vite, Three.js'),
      out('Pets     1 cat, 1 owl (somewhere on this page)'),
      out('Theme    ' + (dark ? 'dark' : 'light')),
    ],
    meow: () => {
      window.dispatchEvent(new Event('cat-rain'))
      return [out('Meow.')]
    },
    owl: () => {
      window.dispatchEvent(new Event('owl-summon'))
      return [out('Hoo. Look up, it is on its way.')]
    },
    echo: (args) => [out(args.join(' '))],
    date: () => [out(new Date().toString())],
    uname: () => [out('Linux afif-site 6.9.0-vibes #1 SMP PREEMPT x86_64 GNU/Linux')],
    history: () => hist.map((h, i) => out(`  ${i + 1}  ${h}`)),
    clear: () => 'clear',
    exit: (_a, close) => {
      close()
      return []
    },
  }
  COMMANDS.quit = COMMANDS.exit
  COMMANDS.pwd = () => [out(cwd)]
  COMMANDS.cat = ([f]) => (f ? [err(`cat: ${f}: nothing to read here, but the cat says hi.`)] : [out('Meow?')])

  const run = (raw) => {
    const text = raw.trim()
    print({ k: 'in', t: text, cwd })
    if (!text) return
    setHist((h) => [...h, text])
    hi.current = -1
    const lower = text.toLowerCase()
    if (JOKES[lower] !== undefined && JOKES[lower] !== null) return print(JOKES[lower])
    const [cmd, ...args] = text.split(/\s+/)
    const fn = COMMANDS[cmd.toLowerCase()]
    if (!fn) {
      const near = Object.keys(COMMANDS).find((c) => c.startsWith(cmd.toLowerCase().slice(0, 2)))
      return print(err(`${cmd}: command not found.${near ? ` Did you mean ${near}?` : ''} Try help.`))
    }
    const res = fn(args, () => setOpen(false))
    if (res === 'clear') setLines([])
    else if (res?.length) print(res)
  }

  const complete = () => {
    const parts = val.split(/\s+/)
    const last = parts[parts.length - 1].toLowerCase()
    let pool = Object.keys(COMMANDS)
    if (parts.length > 1) {
      const c = parts[0].toLowerCase()
      pool =
        c === 'cd' ? PAGES.map(([n]) => n) :
        c === 'play' ? GAME_IDS :
        c === 'open' ? links.map((l) => l.label.toLowerCase()) :
        c === 'ls' ? ['pages', 'games', 'kits', 'places', 'notes'] :
        c === 'theme' ? ['dark', 'light'] : []
    }
    const m = pool.filter((p) => p.startsWith(last))
    if (m.length === 1) setVal([...parts.slice(0, -1), m[0]].join(' ') + ' ')
    else if (m.length > 1) print(out(m.join('  ')))
  }

  const onKeyDown = (e) => {
    e.stopPropagation() // keep typing away from the games and shortcuts behind this window
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'Enter') {
      run(val)
      setVal('')
    } else if (e.key === 'Tab') {
      e.preventDefault()
      complete()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!hist.length) return
      hi.current = e.key === 'ArrowUp' ? Math.min(hist.length - 1, hi.current + 1) : Math.max(-1, hi.current - 1)
      setVal(hi.current < 0 ? '' : hist[hist.length - 1 - hi.current])
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  if (!open) return null
  return (
    <div className="term" role="dialog" aria-label="Terminal" onClick={() => inp.current?.focus()}>
      <div className="term-bar">
        <span>afif@site: {cwd}</span>
        <button onClick={() => setOpen(false)} aria-label="Close terminal">esc</button>
      </div>
      <div className="term-body" ref={body}>
        {lines.map((l, i) =>
          l.k === 'in' ? (
            <div key={i} className="t-in"><span className="t-prompt">{l.cwd} $</span> {l.t}</div>
          ) : l.href ? (
            <div key={i} className="t-out"><a href={l.href} target="_blank" rel="noopener noreferrer">{l.t}</a></div>
          ) : (
            <div key={i} className={l.k === 'err' ? 't-err' : 't-out'}>{l.t}</div>
          ),
        )}
        <label className="t-in t-live">
          <span className="t-prompt">{cwd} $</span>
          <input ref={inp} value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={onKeyDown} spellCheck={false} autoComplete="off" autoCapitalize="off" aria-label="Terminal command" />
        </label>
      </div>
    </div>
  )
}
