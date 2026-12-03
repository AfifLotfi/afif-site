// Edit this file to change the content of the site. No component code needed.

export const profile = {
  name: "'Afif",
  taglines: [
    'Computing Science @ SIT',
    'Builds things for fun',
    'Sports fanatic',
    'Both nonchalant and chalant',
    'Certified larper',
    'Only competitive if I know I can win',
    'Got a sweet tooth',
  ],
}

// Colours used by the pixel character. Tweak these to match you.
export const SKIN = '#b57c55'
export const HAIR = '#17120f'

// One entry per life stage, top to bottom.
// - years / text are placeholders: replace them with the real ones.
// - photos: list of images in /public/photos, e.g. ['./photos/baby-1.jpg'] (3 per stage)
// - look: how the pixel character looks at this stage.
//   outfit = baby | kinder | primary | secondary | casual (striped tee) | ns (adds uniform details), pacifier, facepaint (NS camo face), bag = [width, height, depth scale, y] of the backpack, watch, wide, boots, fringe = [height, top y, depth], hairW = hair width, sleeve = sleeve colour, sleeveLen = 1.6 short to 3.2 long, socks, lace = shoelace colour
//   scale = body size, head = head size, hair = [width, height, depth] of the top hair block,
//   hairBack / hairSides = extra hair blocks, shorts = bare lower legs, accessories = bag, hood, beret, prop = hotwheels | kendama | floorball | multimeter | laptop | rifle
const stageList = [
  {
    id: 'baby',
    title: "Baby 'Afif",
    years: '2003 to 2007',
    text: 'Where the story starts. The first few years, before school.',
    photos: ['./photos/baby-1.jpg', './photos/baby-2.jpg', './photos/baby-3.jpg'],
    look: {
      outfit: 'baby', bg: '#ffe3ec', platform: '#ffc2d4', top: '#f6f1e7', bottom: '#f6f1e7', shoe: '#ffffff', extra: '#f6f1e7',
      scale: 0.55, head: 1.3, hair: [0.95, 0.8, 0.95], hairBack: true, hairSides: true, fringe: [0.9, 2.7, 1.0], shorts: false, pacifier: true, accessories: ['hood'],
    },
  },
  {
    id: 'kindergarten',
    title: 'Iman Kindergarten',
    years: '2008 to 2010',
    text: 'My first taste of school.',
    photos: ['./photos/kinder-1.jpg', './photos/kinder-2.jpg', './photos/kinder-3.jpg'],
    look: {
      outfit: 'kinder', bg: '#f6ffc9', platform: '#d0f25c', top: '#dff030', bottom: '#1f9a9a', shoe: '#212529', extra: '#212529',
      scale: 0.62, head: 1.25, hair: [0.95, 0.8, 0.95], hairBack: true, hairSides: true, fringe: [0.9, 2.7, 1.0], shorts: false, prop: 'hotwheels', propScale: 1.9, accessories: [],
    },
  },
  {
    id: 'primary',
    title: 'Anchor Green Primary School',
    years: '2011 to 2016',
    text: 'Six years of primary school. Floorball started here in Primary 3.',
    extras: [
      { tag: "Award", text: "Edusave Award for Achievement, Good Leadership and Service (EAGLES), 2015" },
    ],
    photos: ['./photos/primary-1.jpg', './photos/primary-2.jpg', './photos/primary-3.jpg'],
    look: {
      outfit: 'primary', bg: '#e3fafc', platform: '#8ce99a', top: '#a9c9ee', bottom: '#4a5a6e', shoe: '#1b1b1b', extra: '#e03131',
      scale: 0.76, head: 1.15, hair: [1, 0.6, 1], hairBack: true, hairSides: true, fringe: [0.7, 2.7, 1.0], shorts: true, socks: true, sleeveLen: 1.6, prop: 'kendama', propScale: 1.6, accessories: ['bag'],
    },
  },
  {
    id: 'secondary',
    title: 'Greendale Secondary School',
    years: '2017 to 2020',
    text: 'Four years of secondary school, with floorball a big part of it.',
    extras: [
      { tag: "Award", text: "Edusave Good Progress Award, 2019" },
    ],
    photos: ['./photos/secondary-1.jpg', './photos/secondary-2.jpg', './photos/secondary-3.jpg'],
    look: {
      outfit: 'secondary', bg: '#e6fcf5', platform: '#69db7c', top: '#ffffff', sleeve: '#0b5d3a', bottom: '#868e96', shoe: '#1b1b1b', lace: '#ffd43b', extra: '#2b4c7e',
      scale: 0.92, head: 1.05, hair: [1, 0.9, 1], hairBack: true, hairSides: true, fringe: [1.3, 3.7, 1.2], bag: [1.5, 1.35, 1.9, 6.9], shorts: false, sleeveLen: 1.8, prop: 'floorball', propScale: 1.1, accessories: ['bag'],
    },
  },
  {
    id: 'poly',
    title: 'Temasek Polytechnic',
    years: '2021 to 2023',
    text: 'Studied Computer Engineering, my first proper taste of building things and of an internship.',
    extras: [
      { tag: "Before poly", text: "Part-time at SATS, helping with Jetstar Asia and Qantas airport operations (Jan to Apr 2020)." },
      { tag: "Internship", text: "IT intern at GovTech, Apr 2022 to May 2023. Worked on a Ministry of Manpower tech refresh, making UX designs and mock-ups in Figma." },
      { tag: "Awards", text: "Temasek Polytechnic Engineering Scholarship (2021), Director's List (AY2020/21) and Anugerah Mendaki (2023)." },
    ],
    photos: ['./photos/poly-1.jpg', './photos/poly-2.jpg', './photos/poly-3.jpg'],
    look: {
      outfit: 'casual', bg: '#e0e7ff', platform: '#a5b4fc', top: '#2f6bd6', bottom: '#343a40', shoe: '#ffffff', extra: '#1b1b1b',
      scale: 1, head: 1, hair: [1.1, 1.8, 1.1], hairW: 1.12, hairBack: true, hairSides: true, fringe: [1.7, 2.7, 1.2], shorts: false, sleeveLen: 1.8, prop: 'multimeter', accessories: ['bag'],
    },
  },
  {
    id: 'ns',
    title: 'National Service',
    years: '2023 to 2025',
    text: 'Two years of National Service, and a whole new kind of discipline.',
    extras: [
      { tag: "Service", text: "Infantry trooper in 5 SIR. Private to Lance Corporal to Corporal, and appointed Section 3IC." },
    ],
    photos: ['./photos/ns-1.jpg', './photos/ns-2.jpg', './photos/ns-3.jpg'],
    look: {
      outfit: 'ns', bg: '#e3f0d3', platform: '#8fbf5a', top: '#5b6b3b', bottom: '#5b6b3b', shoe: '#1b1b1b', extra: '#6e7d4f',
      scale: 1, head: 1, hair: [1, 0.25, 1], hairBack: false, hairSides: false, facepaint: true, boots: true, prop: 'rifle', shorts: false, accessories: ['beret'],
    },
  },
  {
    id: 'uni',
    title: "Singapore Institute of Technology",
    years: '2025 to 2028 (current)',
    text: 'Computing Science in a joint degree programme with the University of Glasgow. Picked up silat and served in SITTA.',
    extras: [
      { tag: "Award", text: "SIT Scholarship, 2025" },
    ],
    photos: ['./photos/uni-1.jpg', './photos/uni-2.jpg', './photos/uni-3.jpg'],
    look: {
      outfit: 'plain', bg: '#ffe8cc', platform: '#ffa94d', top: '#25252b', bottom: '#1f1f24', shoe: '#f1f3f5', extra: '#adb5bd',
      scale: 1, head: 1, hair: [1, 0.9, 1], hairBack: true, hairSides: true, fringe: [0.9, 2.7, 1.0], wide: true, watch: true, shorts: false, sleeveLen: 1.8, prop: 'laptop', accessories: [],
    },
  },
]

// Places on the Singapore map (Home). Coordinates are from Google Maps, building level. Schools and venues only, never a home.
// stage = the timeline entry it opens (see stageList ids), or 'community' for the mosque.
export const places = [
  { id: 'iman', stage: 'kindergarten', name: 'IMAN Childcare & Kindergarten', kind: 'Kindergarten', years: '2008 to 2010', note: 'My first taste of school.', lat: 1.3450101733050472, lng: 103.94500215746353 },
  { id: 'anchor', stage: 'primary', name: 'Anchor Green Primary School', kind: 'Primary school', years: '2011 to 2016', note: 'Where floorball started, in Primary 3.', lat: 1.391068086418166, lng: 103.88706385164546 },
  { id: 'greendale', stage: 'secondary', name: 'Greendale Secondary School', kind: 'Secondary school', years: '2017 to 2020', note: 'Four years, with floorball a big part of it.', lat: 1.3975, lng: 103.91111 },
  { id: 'tp', stage: 'poly', name: 'Temasek Polytechnic', kind: 'Polytechnic', years: '2021 to 2023', note: 'Computer Engineering, and my first proper taste of building things.', lat: 1.34543833155422, lng: 103.9339648093182 },
  { id: 'mosque', stage: 'community', name: 'Al-Mawaddah Mosque', kind: 'Fitwah Al-Mawaddah', years: '2021 to now', note: 'Youth wing of the mosque, from the ground up to President.', lat: 1.3838765155828356, lng: 103.89052322651845 },
  { id: 'tekong', stage: 'ns', name: 'Pulau Tekong', kind: 'National Service', years: '2023 to 2025', note: 'Two years of National Service, and a whole new kind of discipline.', lat: 1.408435457178435, lng: 104.02951989244144 },
  { id: 'kranji', stage: 'ns', name: 'Kranji Camp III', kind: 'National Service', years: '2023 to 2025', note: 'The other half of National Service.', lat: 1.4034695415146792, lng: 103.74254723629956 },
  { id: 'sit', stage: 'uni', name: 'Singapore Institute of Technology', kind: 'University', years: '2025 to 2028', note: 'Computing Science with Glasgow. Silat and SITTA happen here too.', lat: 1.414402061066513, lng: 103.91233018233658 },
]

// Photos get a version tag so browsers fetch a replaced photo instead of showing a cached old one.
// Bump PHOTO_VERSION whenever a photo is swapped for a new image with the same file name.
const PHOTO_VERSION = 6
export const stages = stageList.map((s) => ({ ...s, photos: s.photos.map((p) => `${p}?v=${PHOTO_VERSION}`) }))

// The lead project. The team is credited by name in the photo caption, with their consent via Afif.
export const featuredProject = {
  title: 'Sanative Care Device',
  where: 'Temasek Polytechnic, 2022 to 2023',
  award: 'Merit Award, Design Category, ARTSIC 2023',
  blurb:
    'A breathing trainer that goes after two health problems at once: respiratory issues and stress. You breathe out into the device to play a mobile game, an aromatherapy spray helps you relax, and a website lets doctors and caregivers track progress.',
  helps: 'Made for people with respiratory conditions, post-COVID symptoms, or stress and anxiety, so they can recover and relax at home.',
  features: [
    'Convenient: no trip to the hospital for the test',
    'Engaging: the breathing exercise is a mobile game starring a flying fish',
    'Low cost and a decent size',
    'Easy to use',
  ],
  path: [
    { year: '2022', text: 'Entered ARTSIC as a team of two and earned a Certificate of Participation. No award, but the judges gave useful feedback.' },
    { year: '2023', text: 'Reworked the idea from that feedback and entered again with one more teammate, Harsh. This time it won the Merit Award in the Design Category.' },
  ],
  role: [
    'Built the mobile game in Android Studio.',
    'Built the PHP website with a MySQL database.',
    'Brought the hardware, circuit and 3D-printed body together into one working device.',
  ],
  tags: ['Android Studio', 'PHP', 'MySQL', 'Hardware', '3D printing', 'Award winner'],
  team: {
    src: `./photos/sanative-team.jpg?v=${PHOTO_VERSION}`,
    alt: 'The Sanative Care Device team with the device, giving thumbs up',
    caption: "Left to right: Muhammad 'Afif Bin Muhd Lotfi Jarhom, John Romeo Brian Lateo Argana, Harsh Kunal",
  },
  photos: [
    { src: './photos/sanative-2.jpg', alt: 'The ARTSIC 2023 Merit Award trophy, Design Category' },
  ].map((p) => ({ ...p, src: `${p.src}?v=${PHOTO_VERSION}` })),
  link: null,
}

// Swap the "#" links for real repo or demo URLs when you have them.
// Own side work, shown as cards. Keep these honest: only things Afif made because he wanted to.
export const sideProjects = [
  {
    title: 'This website',
    blurb: 'Another avenue for myself, a little corner to have some fun and let my creativity show.',
    tags: ['React', 'Three.js', 'Vite'],
    color: '#ffd23f',
    href: 'https://github.com/AfifLotfi/afif-site',
  },
  {
    title: 'UI drafts for friends',
    blurb: 'I like drafting UI designs for people on the side. Mostly Figma, mostly because it is fun.',
    tags: ['UI/UX', 'Figma', 'Branding'],
    color: '#ff8fab',
    href: null,
  },
]

// School projects, downplayed on purpose: they were coursework, so they live in a collapsed list.
export const schoolWork = [
  { title: 'NightLink', what: 'Late-night shuttle booking prototype', tags: 'HCI, UI/UX, Playwright' },
  { title: 'SpeakRead AI', what: 'Reading and speaking practice with AI feedback', tags: 'AI, UI/UX, Team' },
  { title: 'Robo Wheeler', what: 'Robot car on the RP2040 with FreeRTOS', tags: 'Embedded, C' },
  { title: 'USB File Transfer Monitor', what: 'Linux kernel module plus Python watchdog on a Pi 4', tags: 'Linux kernel, C, Python' },
  { title: 'Clinic Management System', what: 'Clinic web app with patient timelines and billing', tags: 'Rust, Actix Web, SQLite' },
  { title: 'Scotland OIP: Air Ambulance Station', what: 'Computing and network stack, plus an underground airport concept with WebAR wayfinding', tags: 'FastAPI, PostgreSQL, MQTT, Design, Team' },
  { title: 'Smart Office Energy Automation', what: 'Three-node Pi IoT prototype, plenty of sensor debugging', tags: 'IoT, MQTT, Redis' },
  { title: 'Life Simulator', what: 'Sims-style simulator built around design patterns', tags: 'Java, OOP, Team' },
  { title: 'Airline Flight System', what: 'Flight management with fast search over large data', tags: 'Python, DSA' },
  { title: 'E-commerce Platform', what: 'Full-stack online store built with a group', tags: 'Full-stack, Group' },
  { title: 'Sports Product Review Platform', what: 'Accounts and CRUD for products and reviews', tags: 'C#, Full-stack, Group' },
  { title: 'SIT IT Helpdesk Modernisation', what: 'ITIL-aligned proposal for campus helpdesk workflows', tags: 'ITIL, Proposal' },
  { title: 'Tic-Tac-Toe', what: 'C and Raylib game for an IoT tablet, with Minimax AI', tags: 'C, Raylib' },
]

export const notes = [
  {
    date: '2026-12',
    title: 'Why this site exists',
    body: 'Mostly because I wanted a corner of the internet that is not a LinkedIn post. It is for fun, it will be a bit messy, and I will keep adding to it.',
  },
  {
    date: '2026-12',
    title: 'Notes to self',
    body: 'Ship small. Write things down. Make the thing work first, then make it pretty. Then make it work again.',
  },
]

// Fill in the real URLs. Anything left as '#' still renders but goes nowhere.
export const links = [
  { label: 'GitHub', handle: '@AfifLotfi', href: 'https://github.com/AfifLotfi', icon: 'code', color: '#c5f6fa' },
  { label: 'LinkedIn', handle: 'muhammad-afif-jarhom', href: 'https://www.linkedin.com/in/muhammad-afif-jarhom', icon: 'case', color: '#a5d8ff' },
  { label: 'Instagram', handle: '@afif.jarhom', href: 'https://www.instagram.com/afif.jarhom/', icon: 'camera', color: '#ffc9de' },
  { label: 'TikTok', handle: '@hickbubs', href: 'https://www.tiktok.com/@hickbubs', icon: 'phone', color: '#d0bfff' },
  { label: 'X', handle: '@its_afiffff', href: 'https://twitter.com/its_afiffff', icon: 'chat', color: '#e9ecef' },
  { label: 'Spotify', handle: 'what I am listening to', href: 'https://open.spotify.com/user/t8dz00baqpzd9fe7iyz125rlf', icon: 'phones', color: '#b2f2bb' },
  { label: 'Email', handle: 'afif.jarhom@gmail.com', href: 'mailto:afif.jarhom@gmail.com', icon: 'mail', color: '#ffec99' },
  { label: 'Linktree', handle: 'linktr.ee/itsafif', href: 'https://linktr.ee/itsafif', icon: 'tree', color: '#d8f5a2' },
]

// Community and leadership. Photos go in the photos array of each entry (public/photos/...).
export const community = [
  {
    id: 'fitwah',
    ig: { url: 'https://www.instagram.com/fitwah.almawaddah/', handle: '@fitwah.almawaddah' },
    title: 'Fitwah Al-Mawaddah',
    where: "Youth wing of Al-Mawaddah Mosque, 2021 to now",
    years: '2021 to now',
    blurb: 'Part of the EXCO since 2021, planning events for youths such as classes, camps and community engagement. I started on the ground and ended up leading it.',
    roles: [
      { when: '2021', what: 'Member of Operations' },
      { when: '2022', what: 'Head of Programs' },
      { when: '2023 to 2025', what: 'President' },
      { when: '2026 to now', what: 'Advisor' },
    ],
    extra: 'Also a community volunteer at Al-Mawaddah Mosque since 2021, helping around the mosque and at events.',
    color: '#b2f2bb',
    photos: ['./photos/fitwah-1.jpg', './photos/fitwah-2.jpg', './photos/fitwah-3.jpg', './photos/fitwah-4.jpg'].map((p) => `${p}?v=${PHOTO_VERSION}`),
  },
  {
    id: 'sitta',
    ig: { url: 'https://www.instagram.com/sittasociety/', handle: '@sittasociety' },
    title: 'SITTA Society',
    where: 'Singapore Institute of Technology, 2025 to now',
    years: '2025 to now',
    blurb: 'A student-led Muslim community started by SIT students in 2019, with a vision to cultivate People of the Heart. We create spaces for connection, reflection and service through dialogue sessions, community initiatives and collaborations with external partners.',
    roles: [
      { when: 'Sep 2025 to Aug 2026', what: 'Welfare Officer' },
      { when: 'Sep 2026 to now', what: 'Public Relations Officer' },
    ],
    extra: 'As PRO I look after how SITTA communicates, from our posts and messaging to our relationships with partners and the wider community. Before that, as Welfare Officer, I took care of the internal wellbeing of the EXCO.',
    color: '#ffc9de',
    photos: ['./photos/sitta-1.jpg', './photos/sitta-2.jpg', './photos/sitta-3.jpg', './photos/sitta-4.jpg'].map((p) => `${p}?v=${PHOTO_VERSION}`),
  },
]

// Kit room: shirts, drawn in pixel style with colours and names only (no crests or sponsors).
// Kit room. cut: 'tee' (football) or 'tank' (basketball). body is the shirt colour, trim the edges,
// ink the name and number. stripe adds vertical stripes, fade turns the body into a top to bottom
// gradient. front sets what the front of the shirt shows (a plain wordmark and a band, chevron or sash).
// city: true is only used by the Man City filter.
export const kits = [
  {
    id: 'luka-lakers',
    front: { word: 'LAKERS' },
    name: 'Doncic Lakers White',
    tag: 'basketball',
    cut: 'tank',
    blurb: 'Stepback threes, now in purple and gold. Number 77.',
    body: '#f6f3ea',
    trim: '#fdb927',
    ink: '#552583',
    print: { name: 'DONCIC', num: '77' },
  },
  {
    id: 'yamal-coldplay',
    front: { word: 'BARCA', design: 'plain' },
    name: 'Yamal x Coldplay Clasico',
    tag: 'football',
    cut: 'tee',
    blurb: 'The Barca and Coldplay Clasico kit from October 2024, when Yamal still wore 19.',
    body: '#a50044',
    stripe: '#004d98',
    trim: '#edbb00',
    ink: '#edbb00',
    print: { name: 'YAMAL', num: '19' },
  },
  {
    id: 'city-home-aguero',
    front: { word: 'CITY', design: 'band' },
    name: 'City 2019 Home',
    tag: 'football',
    cut: 'tee',
    city: true,
    blurb: 'Sky blue with purple trim. Aguero, number 10, and 93:20.',
    body: '#6cabdd',
    trim: '#5b3a8c',
    ink: '#4a2a7a',
    print: { name: 'AGUERO', num: '10' },
  },
  {
    id: 'city-treble-haaland',
    front: { word: 'CITY', design: 'sash' },
    name: 'City 2023 Treble Home',
    tag: 'football',
    cut: 'tee',
    city: true,
    blurb: 'Sky blue with a navy sash. Haaland, number 9, and 52 goals in a season.',
    body: '#6cabdd',
    trim: '#1c2c5b',
    ink: '#1c2c5b',
    print: { name: 'HAALAND', num: '9' },
  },
  {
    id: 'jordan-bulls-black',
    front: { word: 'BULLS' },
    name: 'Jordan Bulls Black',
    tag: 'basketball',
    cut: 'tank',
    blurb: 'Black Bulls edition. Number 23, obviously.',
    body: '#16161a',
    trim: '#ffffff',
    ink: '#ce1141',
    print: { name: 'JORDAN', num: '23' },
  },
  {
    id: 'spain-away-rodri',
    front: { word: 'ESPANA', design: 'band' },
    name: 'Spain 2026 Away',
    tag: 'football',
    cut: 'tee',
    blurb: 'World Cup winners. Off-white and maroon, with the 16 that lifted the trophy.',
    body: '#f1ead8',
    trim: '#c9a227',
    ink: '#7a1f3d',
    print: { name: 'RODRI', num: '16' },
  },
  {
    id: 'custom',
    name: 'Your name here',
    tag: 'custom',
    cut: 'tee',
    custom: true,
    blurb: 'Pick a colour, a name and a number. Free, since nothing in this shop costs anything.',
    body: '#ffd23f',
    trim: '#1b1b1b',
    ink: '#1b1b1b',
    print: { name: 'YOU', num: '10' },
  },
  {
    id: 'city-away-kdb',
    front: { word: 'CITY', design: 'chevron' },
    name: 'City 2019 Away',
    tag: 'football',
    cut: 'tee',
    city: true,
    blurb: 'Black with pink and yellow. De Bruyne, number 17.',
    body: '#1c1c20',
    trim: '#f48fb1',
    ink: '#ffe14d',
    print: { name: 'DE BRUYNE', num: '17' },
  },
  {
    id: 'city-third-silva',
    front: { word: 'CITY', design: 'plain' },
    name: 'City 2019 Third',
    tag: 'football',
    cut: 'tee',
    city: true,
    blurb: 'The yellow and peach one everybody argued about. David Silva, number 21.',
    body: '#f6e04a',
    fade: '#f9a98b',
    trim: '#1c1c20',
    ink: '#1c1c20',
    print: { name: 'SILVA', num: '21' },
  },
  {
    id: 'argentina-messi',
    front: { word: 'ARGENTINA', design: 'plain' },
    name: 'Argentina Home',
    tag: 'football',
    cut: 'tee',
    blurb: 'Sky blue and white stripes. Messi, number 10.',
    body: '#75aadb',
    stripe: '#ffffff',
    trim: '#1c2b57',
    ink: '#1c2b57',
    print: { name: 'MESSI', num: '10' },
  },
  {
    id: 'carter-raptors',
    front: { word: 'RAPTORS' },
    name: 'Carter Raptors Retro',
    tag: 'basketball',
    cut: 'tank',
    blurb: 'The purple throwback. Vince Carter, number 15.',
    body: '#5f259f',
    trim: '#16161a',
    ink: '#ffffff',
    print: { name: 'CARTER', num: '15' },
  },
  {
    id: 'turkey-retro',
    front: { word: 'TURKIYE', design: 'chevron' },
    name: 'Turkey Retro',
    tag: 'football',
    cut: 'tee',
    blurb: 'Retro red. Sukur, number 9.',
    body: '#d7192a',
    trim: '#ffffff',
    ink: '#ffffff',
    print: { name: 'SUKUR', num: '9' },
  },
  {
    id: 'guler-turkey-away',
    front: { word: 'TURKIYE', design: 'band' },
    name: 'Turkey 2026 Away',
    tag: 'football',
    cut: 'tee',
    blurb: 'White with the red band, from the World Cup. Guler, number 8.',
    body: '#f7f7f7',
    trim: '#d7192a',
    ink: '#d7192a',
    print: { name: 'GULER', num: '8' },
  },
  {
    id: 'luka-allstar-2020',
    front: { word: 'ALL-STAR' },
    name: 'Doncic All-Star 2020',
    tag: 'basketball',
    cut: 'tank',
    blurb: 'Chicago, 2020. All of Team LeBron wore number 2 that night, for Gianna Bryant.',
    body: '#2a6bd1',
    trim: '#e03a3e',
    ink: '#ffffff',
    print: { name: 'DONCIC', num: '2' },
  },
  {
    id: 'germany-retro',
    front: { word: 'GERMANY', design: 'chevron' },
    name: 'Germany Retro Green',
    tag: 'football',
    cut: 'tee',
    blurb: 'The green away shirt. Matthaus, number 10.',
    body: '#2d8a46',
    trim: '#16161a',
    ink: '#ffffff',
    print: { name: 'MATTHAUS', num: '10' },
  },
  {
    id: 'curry-warriors',
    front: { word: 'WARRIORS' },
    name: 'Curry Warriors',
    tag: 'basketball',
    cut: 'tank',
    wish: true,
    blurb: 'Not in the collection yet, but it should be. Number 30.',
    body: '#1d428a',
    trim: '#ffc72c',
    ink: '#ffc72c',
    print: { name: 'CURRY', num: '30' },
  },
]

// Colours offered on the custom shirt.
export const customColours = [
  { name: 'Sunshine', hex: '#ffd23f' },
  { name: 'Sky blue', hex: '#6cabdd' },
  { name: 'Red', hex: '#d7263d' },
  { name: 'Navy', hex: '#1f2a5c' },
  { name: 'Forest', hex: '#2d8a46' },
  { name: 'Purple', hex: '#6b2c91' },
  { name: 'Pink', hex: '#ff8fab' },
  { name: 'Black', hex: '#1c1c20' },
  { name: 'White', hex: '#f6f3ea' },
]
export const customInks = [
  { name: 'Black', hex: '#1c1c20' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Gold', hex: '#ffc72c' },
  { name: 'Navy', hex: '#1f2a5c' },
]

// The music chip at the top of each page (except Home) opens a Spotify player with that page's playlists.
// Each entry is { name, uri } using the Spotify URI (spotify:playlist:ID or spotify:track:ID, the ID is the bit
// after open.spotify.com/playlist/ in a share link). Visitors who are not signed in to Spotify get 30 second previews.
const pl = (id) => `spotify:playlist:${id}`
export const music = {
  spotify: 'https://open.spotify.com/user/t8dz00baqpzd9fe7iyz125rlf',
  playlists: {
    arcade: [
      { name: '1980s Retrogamer', uri: pl('2oDqLRHlBAJ1QhR33HFZug') },
      { name: 'Retro game tunes', uri: pl('6Xm1bdPu56EErvBSDvYUly') },
    ],
    kits: [
      { name: 'EA SPORTS FC 27', uri: pl('37i9dQZF1DX4vgOVqe6BJn') },
      { name: 'EA SPORTS FC Ultimate Mix', uri: pl('37i9dQZF1DWTMWIpgAlsRJ') },
      { name: 'NBA 2K26', uri: pl('2X7EFe9u9O2V4dEdXTGvSe') },
      { name: 'Blue Moon (City anthem)', uri: 'spotify:track:42ojLX3UYsp4XhaX0sx29E', cityTrack: true },
    ],
    notes: [
      { name: 'lofi beats', uri: pl('37i9dQZF1DWWQRwui0ExPn') },
      { name: 'chill lofi study', uri: pl('37i9dQZF1DX8Uebhn9wzrS') },
    ],
    links: [
      { name: 'Elevator music', uri: pl('0NUtHPgeWm833NU14csQZi') },
      { name: 'Easy listening and lounge', uri: pl('7j11Ci9gxeSMEWJzVs6Hjh') },
    ],
  },
}
