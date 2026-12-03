import { W, H, px, disc, txt, makeGame } from './engine.js'

// Rebuilt from a uni group project (originally written in C with raylib).
// You are X and move first. The AI is O, in four levels:
//   Easy       Naive Bayes, 50% random moves, model retrained every time you pick it
//   Medium     Naive Bayes, 10% random moves, fixed seed so it plays the same every time
//   Hard       minimax, 12% random moves
//   Impossible pure minimax
// The Naive Bayes model learns from every finished tic-tac-toe board (958 of them, X moving
// first) labelled "X won" or "X did not win". The AI then picks the move that makes the
// resulting board look LEAST likely to be an X win.

const X = 1
const O = 2
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

const BX = 12
const BY = 34
const CS = 36

const LEVELS = [
  { name: 'EASY', col: '#8ce99a', algo: ['NAIVE BAYES', '50% RANDOM'], ml: true, eps: 50 },
  { name: 'MEDIUM', col: '#ffd23f', algo: ['NAIVE BAYES', '10% RANDOM'], ml: true, eps: 10 },
  { name: 'HARD', col: '#ff9f43', algo: ['MINIMAX', '12% RANDOM'], ml: false, eps: 12 },
  { name: 'IMPOSSIBLE', col: '#ff4d6d', algo: ['MINIMAX', 'NO MISTAKES'], ml: false, eps: 0 },
]

// ---------- board rules ----------
function judge(b) {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[c] === b[d]) return { win: b[a], line: [a, c, d] }
  return { win: 0, line: null, full: b.every(Boolean) }
}
const empties = (b) => b.reduce((acc, v, i) => (v ? acc : [...acc, i]), [])

// ---------- dataset: every finished board, X moving first ----------
let DATA = null
function dataset() {
  if (DATA) return DATA
  const seen = new Map()
  const b = Array(9).fill(0)
  const walk = (turn) => {
    const r = judge(b)
    if (r.win || r.full) {
      seen.set(b.join(''), r.win === X ? 1 : 0)
      return
    }
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue
      b[i] = turn
      walk(turn === X ? O : X)
      b[i] = 0
    }
  }
  walk(X)
  DATA = [...seen].map(([k, label]) => ({ feat: [...k].map((ch) => (ch === '1' ? 0 : ch === '2' ? 1 : 2)), label }))
  return DATA
}

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- Naive Bayes (categorical, Laplace smoothing) ----------
// features are the 9 cells, each 0 = X, 1 = O, 2 = blank. label 1 = X wins.
function trainNB(seed) {
  const rows = dataset().slice()
  const rand = seed == null ? Math.random : mulberry32(seed)
  for (let i = rows.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[rows[i], rows[j]] = [rows[j], rows[i]]
  }
  const nTrain = Math.floor(0.8 * rows.length)
  const m = {
    classCount: [0, 0],
    total: 0,
    count: [0, 1].map(() => Array.from({ length: 9 }, () => [0, 0, 0])),
  }
  for (let i = 0; i < nTrain; i++) {
    const { feat, label } = rows[i]
    m.classCount[label]++
    m.total++
    feat.forEach((v, j) => m.count[label][j][v]++)
  }
  const test = rows.slice(nTrain)
  const right = test.filter((r) => (probX(m, r.feat) >= 0.5 ? 1 : 0) === r.label).length
  m.accuracy = right / test.length
  return m
}

function probX(m, feat) {
  const logp = [0, 0]
  for (let c = 0; c < 2; c++) {
    logp[c] = Math.log((m.classCount[c] + 1) / (m.total + 2))
    for (let j = 0; j < 9; j++) logp[c] += Math.log((m.count[c][j][feat[j]] + 1) / (m.classCount[c] + 3))
  }
  const top = Math.max(logp[0], logp[1])
  const ea = Math.exp(logp[0] - top)
  const eb = Math.exp(logp[1] - top)
  return eb / (ea + eb)
}

const featOf = (b) => b.map((v) => (v === X ? 0 : v === O ? 1 : 2))

// ---------- minimax: +10 AI win, -10 AI loss, 0 draw ----------
function minimax(b, ai, aiTurn) {
  const r = judge(b)
  if (r.win) return r.win === ai ? 10 : -10
  if (r.full) return 0
  const opp = ai === X ? O : X
  let best = aiTurn ? -10000 : 10000
  for (const m of empties(b)) {
    b[m] = aiTurn ? ai : opp
    const v = minimax(b, ai, !aiTurn)
    b[m] = 0
    best = aiTurn ? Math.max(best, v) : Math.min(best, v)
  }
  return best
}

// Looks at every legal move and decides. `shown` is what the little numbers on the board say.
function decide(b, level, model) {
  const moves = empties(b)
  const shown = Array(9).fill(null)
  if (Math.random() * 100 < level.eps) {
    return { move: moves[Math.floor(Math.random() * moves.length)], shown, slip: true }
  }
  let best = level.ml ? 2 : -10000
  let move = moves[0]
  for (const m of moves) {
    b[m] = O
    if (level.ml) {
      const p = probX(model, featOf(b))
      shown[m] = `${Math.round(p * 100)}%`
      if (p < best) {
        best = p
        move = m
      }
    } else {
      const v = minimax(b, O, false)
      shown[m] = v > 0 ? '+10' : v < 0 ? '-10' : '0'
      if (v > best) {
        best = v
        move = m
      }
    }
    b[m] = 0
  }
  return { move, shown, slip: false }
}

// ---------- scoreboard (wins, draws, losses per level) ----------
const TALLY_KEY = 'afif-ttt-tally'
function loadTally() {
  try {
    const t = JSON.parse(localStorage.getItem(TALLY_KEY))
    if (Array.isArray(t) && t.length === 4) return t
  } catch {
    /* no saved scoreboard yet */
  }
  return LEVELS.map(() => [0, 0, 0])
}
function saveTally(t) {
  try {
    localStorage.setItem(TALLY_KEY, JSON.stringify(t))
  } catch {
    /* storage can be blocked, the scoreboard just will not persist */
  }
}

export function createTicTacToe() {
  let s
  let level = 0
  let streak = 0
  let tally = loadTally()
  const models = {} // Medium is trained once, Easy is retrained whenever it is picked

  const modelFor = (lv) => {
    if (!LEVELS[lv].ml) return null
    if (lv === 0) models[0] ??= trainNB(null)
    if (lv === 1) models[1] ??= trainNB(42)
    return models[lv]
  }

  const newRound = () => {
    s = { b: Array(9).fill(0), turn: X, think: 0, plan: null, line: null, result: '', hover: -1, t: 0, last: -1 }
  }

  const place = (g, i, who) => {
    s.b[i] = who
    s.last = i
    const r = judge(s.b)
    if (r.win || r.full) {
      s.turn = 0
      s.line = r.line
      const t = tally[level]
      if (r.win === X) {
        t[0]++
        streak++
        s.result = 'YOU WIN!'
      } else if (r.win === O) {
        t[2]++
        s.result = 'AI WINS'
      } else {
        t[1]++
        s.result = 'DRAW'
      }
      saveTally(tally)
      g.score = streak
      g.finish(s.result)
      if (r.win === O) streak = 0
      return
    }
    s.turn = who === X ? O : X
    if (s.turn === O) {
      s.plan = decide(s.b, LEVELS[level], modelFor(level))
      s.think = 0.85
    }
  }

  const cellAt = (x, y) => {
    const cx = Math.floor((x - BX) / CS)
    const cy = Math.floor((y - BY) / CS)
    return cx < 0 || cx > 2 || cy < 0 || cy > 2 ? -1 : cy * 3 + cx
  }

  const impl = {
    peek: () => s,
    title: 'TIC-TAC-TOE',
    intro: 'You are X. Beat the algorithm.',
    ownOver: true,
    start() {
      // Easy retrains a fresh model every round, like the original did each run
      if (level === 0) delete models[0]
      newRound()
    },
    hover(g, x, y) {
      if (s) s.hover = cellAt(x, y)
    },
    input(g, name, arg, fresh) {
      if (/^d\d$/.test(name)) {
        level = Number(name[1])
        if (level === 0) delete models[0]
        streak = 0
        newRound()
        if (g.phase === 'play') g.score = 0
        return
      }
      if (fresh || s.turn !== X) return
      let i = -1
      if (/^c\d$/.test(name)) i = Number(name[1])
      else if (name === 'action' && arg) i = cellAt(arg.x, arg.y)
      if (i < 0 || s.b[i]) return
      place(g, i, X)
    },
    update(g, dt) {
      s.t += dt
      if (s.turn === O && s.plan) {
        s.think -= dt
        if (s.think <= 0) {
          const { move, slip } = s.plan
          s.plan = null
          if (slip) g.pop('OOPS', BX + (move % 3) * CS + CS / 2, BY + Math.floor(move / 3) * CS, '#ff8fab')
          place(g, move, O)
        }
      }
    },
    draw(c, g) {
      const lv = LEVELS[level]
      const model = lv.ml ? modelFor(level) : null
      px(c, 0, 0, W, H, '#1b1b2f')
      px(c, 0, 0, W, 2, lv.col)

      txt(c, 'TIC-TAC-TOE', 12, 8, '#ffd23f', { size: 10 })
      const status =
        g.phase === 'over' ? s.result : s.turn === X ? 'YOUR TURN' : s.plan ? 'AI IS THINKING' : ''
      const statusCol = s.result === 'YOU WIN!' ? '#8ce99a' : s.result === 'AI WINS' ? '#ff4d6d' : '#fff'
      txt(c, status, 12, 21, g.phase === 'over' ? statusCol : '#9aa0b4', { size: 8 })

      // board
      for (let i = 0; i < 9; i++) {
        const x = BX + (i % 3) * CS
        const y = BY + Math.floor(i / 3) * CS
        const winCell = s.line?.includes(i)
        px(c, x + 1, y + 1, CS - 2, CS - 2, winCell ? '#35603f' : '#26263f')
        if (s.hover === i && !s.b[i] && s.turn === X && g.phase === 'play') px(c, x + 1, y + 1, CS - 2, CS - 2, '#34345a')
        if (s.last === i && g.phase === 'play') px(c, x + 1, y + CS - 3, CS - 2, 2, '#9aa0b4')
        const cx = x + CS / 2
        const cy = y + CS / 2
        if (s.b[i] === X) {
          for (let k = -10; k <= 10; k++) {
            px(c, cx + k - 1, cy + k - 1, 3, 3, '#ff8fab')
            px(c, cx + k - 1, cy - k - 1, 3, 3, '#ff8fab')
          }
        } else if (s.b[i] === O) {
          disc(c, cx, cy, 11, '#6cabdd')
          disc(c, cx, cy, 7, winCell ? '#35603f' : '#26263f')
        } else if (s.plan && s.plan.shown[i] != null) {
          const chosen = s.plan.move === i && s.think < 0.45
          txt(c, s.plan.shown[i], cx, cy - 3, chosen ? '#ffd23f' : '#9aa0b4', { align: 'center', size: 7, shadow: null })
        } else if (g.phase === 'play' && s.turn === X) {
          txt(c, String(i + 1), x + 3, y + 3, '#4a4a6a', { size: 6, shadow: null })
        }
      }
      // win line
      if (s.line) {
        const [a, , d] = s.line
        const ax = BX + (a % 3) * CS + CS / 2
        const ay = BY + Math.floor(a / 3) * CS + CS / 2
        const dx = BX + (d % 3) * CS + CS / 2
        const dy = BY + Math.floor(d / 3) * CS + CS / 2
        for (let k = 0; k <= 36; k++) px(c, ax + ((dx - ax) * k) / 36 - 1, ay + ((dy - ay) * k) / 36 - 1, 3, 3, '#ffd23f')
      }

      // side panel
      txt(c, lv.name, 136, 34, lv.col, { size: 10 })
      txt(c, lv.algo[0], 136, 48, '#fff', { size: 8 })
      txt(c, lv.algo[1], 136, 58, '#9aa0b4', { size: 8 })
      txt(c, model ? `MODEL ACC ${Math.round(model.accuracy * 100)}%` : 'SEARCHES EVERY MOVE', 136, 72, '#6cabdd', { size: 7 })
      txt(c, 'W-D-L', 136, 88, '#9aa0b4', { size: 8 })
      const t = tally[level]
      txt(c, `${t[0]}-${t[1]}-${t[2]}`, 136, 98, '#fff', { size: 10 })
      txt(c, `STREAK ${streak}`, 136, 114, '#ffd23f', { size: 8 })
      if (g.phase === 'over') {
        if (g.clock - g.overAt > 0.6 && Math.floor(g.clock * 2.5) % 2 === 0) txt(c, 'TAP TO PLAY AGAIN', 136, 128, '#ff8fab', { size: 7 })
      } else {
        txt(c, 'KEYS 1-9 OR TAP', 136, 128, '#4a4a6a', { size: 7, shadow: null })
      }
    },
  }
  return makeGame('tictactoe', impl)
}
