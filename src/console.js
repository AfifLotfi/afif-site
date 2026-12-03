// A little something for anyone who opens the dev tools. The art is pre-rendered
// text, one word per block so it stays readable in a narrow console panel.
const ART = " ___\n|_ _|\n | |\n|___|\n\n\n ___ ___ ___\n(_-</ -_) -_)\n/__/\\___\\___|\n\n\n _  _ ___ _  _\n| || / _ \\ || |\n \\_, \\___/\\_,_|\n |__/\n                  _   _\n ____ _  ___ __ _| |_(_)_ _  __ _\n(_-< ' \\/ -_) _` | / / | ' \\/ _` |\n/__/_||_\\___\\__,_|_\\_\\_|_||_\\__, |\n                            |___/\n _\n(_)_ _\n| | ' \\\n|_|_||_|\n\n _   _\n| |_| |_  ___\n|  _| ' \\/ -_)\n \\__|_||_\\___|\n\n                     _\n __ ___ _ _  ___ ___| |___\n/ _/ _ \\ ' \\(_-</ _ \\ / -_)\n\\__\\___/_||_/__/\\___/_\\___|\n\n _ ___\n(_)   \\\n _| |) |\n(_)___/\n"

export function consoleEgg() {
  if (typeof console === 'undefined') return
  console.log('%c' + ART, 'font-family: monospace; color: #ff8fab; line-height: 1.1;')
  console.log(
    '%cpsst, there are a few more secrets hiding on this page. try poking the little guy, flipping a photo, clicking my name when it turns purple, finding the cat, pressing the owl, or flipping the custom shirt over.',
    'font-family: monospace; color: #ffd23f; font-size: 12px;',
  )
}
