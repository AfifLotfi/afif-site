// Fair random helpers shared by the party games (crypto based, no modulo bias).
export const rnd = (n) => {
  const a = new Uint32Array(1)
  const lim = Math.floor(2 ** 32 / n) * n
  do crypto.getRandomValues(a)
  while (a[0] >= lim)
  return a[0] % n
}
export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const pick = (arr) => arr[rnd(arr.length)]
