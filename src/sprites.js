// Pixel sprites for the roaming cat and owl, and the cat rain. '#' is the body, other letters are palette keys.

export const CAT_WALK_A = [
  '.............##..##.',
  '.............#p##p#.',
  '.dd..........######.',
  '.##..........######.',
  '.##..###########e#e.',
  '.##.###############.',
  '.##.#############n#.',
  '.##################.',
  '.###ssssssssssss....',
  '....############....',
  '....##..##..##.##...',
  '....##..##..##.##...',
  '....d#..d#..d#.d#...',
  '....................',
]

export const CAT_WALK_B = [
  '.............##..##.',
  '.............#p##p#.',
  '.dd..........######.',
  '.##..........######.',
  '.##..###########e#e.',
  '.##.###############.',
  '.##.#############n#.',
  '.##################.',
  '.###ssssssssssss....',
  '....############....',
  '.....####..##.##....',
  '.....####..##.##....',
  '.....d#d#..d#.d#....',
  '....................',
]

export const CAT_IDLE = [
  '.............##..##.',
  '.............#p##p#.',
  '.............######.',
  '.............######.',
  '.....###########e#e.',
  '....###############.',
  '##..#############n#.',
  '##..###############.',
  '####ssssssssssss....',
  '.###############....',
  '....##..##..##.##...',
  '....##..##..##.##...',
  '....d#..d#..d#.d#...',
  '....................',
]

export const CAT_SLEEP = [
  '....................',
  '............##..##..',
  '.....########p#.p#..',
  '...###############..',
  '..################..',
  '..############kk#k..',
  'ssss##############..',
  'sssssssssssssssss#..',
  '....................',
]

export const CAT_FRONT = [
  '...#..........#...',
  '...#p........p#...',
  '...#pp######pp#...',
  '...############...',
  '...##e######e##...',
  'kk.##k######k##.kk',
  '...#####nn#####...',
  'kk.############.kk',
  '....##########....',
  '....##########....',
  '....##########..##',
  '....##########.###',
  '....###########.#.',
  '....############..',
  '....##d####d##....',
]

export const OWL_PERCH = [
  '..............',
  '..#d......d#..',
  '..##......##..',
  '..##########..',
  '..#wwwwwwww#..',
  '.##gkkwwgkk##.',
  '.ddkkkwwkkkdd.',
  '.ddkkkookkkdd.',
  '.ddwwwoowwwdd.',
  '.dd#cccccc#dd.',
  '.dd#clcclc#dd.',
  '.dd#ccllcc#dd.',
  '..##########..',
  '....oo..oo....',
  '....oo..oo....',
]

export const OWL_FLY_A = [
  '........................',
  'ddd....#d......d#....ddd',
  'dddddd.##......##.dddddd',
  'dddddd.##########.dddddd',
  'dddddd.#wwwwwwww#.dddddd',
  'dddddd##gkkwwgkk##dddddd',
  'dlllll##kkkwwkkk##llllld',
  '.lllll##kkkookkk##lllll.',
  '......##wwwoowww##......',
  '......###cccccc###......',
  '......###cccccc###......',
  '.......##cccccc##.......',
  '.........oo..oo.........',
  '.........oo..oo.........',
  '........................',
]

export const OWL_FLY_B = [
  '........................',
  '.......#d......d#.......',
  '.......##......##.......',
  '.......##########.......',
  '.......#wwwwwwww#.......',
  '......##gkkwwgkk##......',
  '......##kkkwwkkk##......',
  '.lllll##kkkookkk##lllll.',
  'dlllll##wwwoowww##llllld',
  'dddddd###cccccc###dddddd',
  'dddddd###cccccc###dddddd',
  'dddddd.##cccccc##.dddddd',
  'dddddd...oo..oo...dddddd',
  'ddd......oo..oo......ddd',
  '........................',
]

export const catPal = (body = '#3d3d42', shade = '#26262a') => ({ '#': body, d: shade, s: shade, p: '#f08fb0', e: '#f2a33a', n: '#f08fb0', k: '#15151a' })
export const owlPal = { '#': '#9a6a3a', d: '#5c3a1a', l: '#c99a64', w: '#fbf1dc', k: '#111111', g: '#ffffff', o: '#f2a33a', c: '#d8c9ad' }

// paint rows onto a canvas and hand back a crisp data URL
const cache = new Map()
export function sprite(rows, pal, scale) {
  const key = rows.join('') + JSON.stringify(pal) + scale
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  c.width = rows[0].length * scale
  c.height = rows.length * scale
  const x = c.getContext('2d')
  rows.forEach((r, j) =>
    [...r].forEach((ch, i) => {
      if (pal[ch]) {
        x.fillStyle = pal[ch]
        x.fillRect(i * scale, j * scale, scale, scale)
      }
    }),
  )
  const out = { url: c.toDataURL(), canvas: c, w: c.width, h: c.height }
  cache.set(key, out)
  return out
}

export const REDUCE = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
