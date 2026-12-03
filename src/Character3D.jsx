import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { SKIN, HAIR } from './data'

function webglOk() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// Arm poses per prop: [left arm, right arm] as [x, y, z] rotations. null = keep swinging.
const POSES = {
  rifle: [[-1.15, 0, 0.55], [-1.25, 0, -0.55]],
  laptop: [[-1.1, 0, 0.3], [-1.15, 0, -0.3]],
  hotwheels: [[-1.0, 0, 0.1], null],
  kendama: [[-0.75, 0, 0.1], null],
  floorball: [[-0.5, 0, 0.2], null],
  multimeter: [[-1.0, 0, 0.15], null],
}

// Easter egg: tap the pixel Afif and he reacts to the stage he is in.
const REACTS = {
  baby: { dur: 1.6, say: 'mmm...' },
  kindergarten: { dur: 1.7, say: 'vroom vroom!' },
  primary: { dur: 1.6, say: 'catch!' },
  secondary: { dur: 1.6, say: 'shoot!' },
  poly: { dur: 1.6, say: 'testing...' },
  ns: { dur: 3.0, say: 'pew pew pew!' },
  uni: { dur: 1.9, say: 'compiling...' },
}

const PIX = 4 // screen pixels per rendered pixel (bigger = chunkier)

const mat = (c) => new THREE.MeshLambertMaterial({ color: c })
function box(w, h, d, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color))
  m.position.set(x, y, z)
  return m
}
function group(...children) {
  const g = new THREE.Group()
  g.add(...children)
  return g
}

function pixelMaterial(draw) {
  const c = document.createElement('canvas')
  c.width = c.height = 16
  draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.NearestFilter
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2, 2)
  t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshLambertMaterial({ map: t })
}

// teal base, navy bands, thin red lines
const tartanMaterial = () =>
  pixelMaterial((g) => {
    g.fillStyle = '#1f9a9a'
    g.fillRect(0, 0, 16, 16)
    g.fillStyle = 'rgba(46,32,110,0.9)'
    g.fillRect(0, 0, 5, 16)
    g.fillRect(0, 0, 16, 5)
    g.fillStyle = '#c0392b'
    g.fillRect(9, 0, 1, 16)
    g.fillRect(0, 9, 16, 1)
    g.fillStyle = 'rgba(255,255,255,0.35)'
    g.fillRect(13, 0, 1, 16)
    g.fillRect(0, 13, 16, 1)
  })

// horizontal tee stripes: blue with thinner yellow bands (ry = how many repeats up the shape)
const stripeMaterial = (ry) => {
  const m = pixelMaterial((g) => {
    g.fillStyle = '#2f6bd6'
    g.fillRect(0, 0, 16, 16)
    g.fillStyle = '#ffd43b'
    g.fillRect(0, 2, 16, 3)
    g.fillRect(0, 10, 16, 3)
  })
  m.map.repeat.set(1, ry)
  return m
}

// blotchy green face paint (fixed seed)
const facePaintTexture = () => {
  const m = pixelMaterial((g) => {
    g.fillStyle = '#5c8a3c'
    g.fillRect(0, 0, 16, 16)
    const cols = ['#4a7330', '#6f9c48', '#3f6428', '#4a7330', '#6f9c48']
    let seed = 11
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
    for (let i = 0; i < 16; i++) {
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]
      g.fillRect(Math.floor(rnd() * 16), Math.floor(rnd() * 16), 2 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 3))
    }
  })
  m.map.repeat.set(1, 1)
  return m
}

// pixelated green/brown/black camouflage (fixed seed so it never changes between loads)
const camoMaterial = () =>
  pixelMaterial((g) => {
    g.fillStyle = '#5b6b3b'
    g.fillRect(0, 0, 16, 16)
    const cols = ['#46562d', '#8b9158', '#2f3b20', '#7a6a44', '#46562d', '#8b9158']
    let seed = 7
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
    for (let i = 0; i < 34; i++) {
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]
      g.fillRect(Math.floor(rnd() * 16), Math.floor(rnd() * 16), 2 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 2))
    }
  })

function buildRig(tartan, facePaintMaterial) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  const torso = box(4.4, 5, 2.4, '#fff', 0, 6.5, 0)
  torso.userData.base = torso.material
  body.add(torso)

  const mkLeg = (x) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 4, 0)
    const upper = box(1.9, 2.4, 2, '#fff', 0, -1.2, 0)
    const lower = box(1.9, 1.2, 2, '#fff', 0, -3, 0)
    const sock = box(2.0, 0.8, 2.1, '#ffffff', 0, -3.2, 0)
    const shoe = box(2.1, 0.5, 2.7, '#fff', 0, -3.75, 0.3)
    const lace = box(1.2, 0.12, 1.1, '#ffd43b', 0, 0.27, 0.7)
    shoe.add(lace)
    upper.userData.base = upper.material
    lower.userData.base = lower.material
    pivot.add(upper, lower, sock, shoe)
    pivot.userData = { upper, lower, sock, shoe, lace }
    body.add(pivot)
    return pivot
  }
  const mkArm = (x, withWatch) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 8.7, 0)
    const skinArm = box(1.5, 3.2, 1.7, SKIN, 0, -1.6, 0)
    const sleeve = box(1.6, 3.2, 1.8, '#fff', 0, -1.6, 0)
    sleeve.userData.base = sleeve.material
    const pipe = box(1.7, 0.25, 1.9, '#1c2b4a', 0, -3.1, 0)
    const hand = box(1.5, 1.1, 1.7, SKIN, 0, -3.75, 0)
    const watch = box(1.7, 0.5, 1.9, '#222', 0, -3.3, 0)
    watch.visible = false
    pivot.add(skinArm, sleeve, pipe, hand)
    if (withWatch) pivot.add(watch)
    // Anchor at the hand that stays upright whatever the arm does, so props are built in body axes
    const anchor = new THREE.Group()
    anchor.position.set(0, -3.9, 0)
    anchor.rotation.order = 'ZYX'
    pivot.add(anchor)
    pivot.userData = { sleeve, pipe, watch, anchor }
    body.add(pivot)
    return pivot
  }
  const legL = mkLeg(-1.1)
  const legR = mkLeg(1.1)
  const armL = mkArm(-3.0, false)
  const armR = mkArm(3.0, true) // wearer's left wrist (+x) carries the watch

  // Head
  const head = new THREE.Group()
  root.add(head)
  const skull = box(5, 5, 5, SKIN)
  const eyeL = box(0.8, 1, 0.3, '#1b1b1b', -1.2, 0.3, 2.55)
  const eyeR = box(0.8, 1, 0.3, '#1b1b1b', 1.2, 0.3, 2.55)
  const mouth = box(1.5, 0.35, 0.3, '#a1404a', 0, -1.3, 2.55)
  const hairTop = box(5.4, 1.4, 5.4, HAIR, 0, 2.8, 0)
  const hairBack = box(5.4, 4.4, 0.8, HAIR, 0, 0.5, -2.4)
  const hairSideL = box(0.8, 2.4, 3.8, HAIR, -2.55, 1.2, -0.4)
  const hairSideR = box(0.8, 2.4, 3.8, HAIR, 2.55, 1.2, -0.4)
  const hairFront = box(5.4, 1, 1, HAIR, 0, 2.2, 2.55)
  const hairGroup = group(hairTop, hairBack, hairSideL, hairSideR, hairFront)

  // NS camo face paint: the whole head is painted (front, both sides, back) in blotchy green, with
  // three black stripes on the face only, slanting from the wearer's top left to bottom right ("/" on screen).
  // Each stripe is broken at the eyes so the eyes stay readable.
  const SL = -0.45
  const tanS = Math.tan(-SL)
  const front = (x0, yc, len) => {
    const b = box(0.5, len, 0.05, '#141a12', x0 + yc * tanS, yc, 2.56)
    b.rotation.z = SL
    return b
  }
  const paintWrap = box(5.06, 5.06, 5.06, '#fff', 0, 0, 0)
  paintWrap.material = facePaintMaterial
  const facepaint = group(
    paintWrap,
    ...[-1.2, 0, 1.2].flatMap((x0) => [front(x0, 1.68, 1.8), front(x0, -1.45, 2.2)]),
  )
  facepaint.visible = false

  // Baby pacifier: nipple, shield, and a ring handle
  const pacifier = group(
    box(0.8, 0.8, 0.7, '#ffcf9f', 0, -1.3, 2.9),
    box(2.4, 1.5, 0.2, '#74c0fc', 0, -1.35, 3.3),
    box(1.5, 0.22, 0.22, '#339af0', 0, -0.8, 3.6),
    box(1.5, 0.22, 0.22, '#339af0', 0, -1.9, 3.6),
    box(0.22, 1.3, 0.22, '#339af0', -0.64, -1.35, 3.6),
    box(0.22, 1.3, 0.22, '#339af0', 0.64, -1.35, 3.6),
  )
  pacifier.visible = false

  head.add(skull, eyeL, eyeR, mouth, hairGroup, pacifier, facepaint)

  // Accessories
  const bag = box(3.8, 4.2, 1.7, '#e03131', 0, 6.6, -2.0)
  const hood = box(4, 1.8, 1.5, '#fff', 0, 8.6, -1.8)
  const beret = group(
    box(5.9, 1.0, 5.9, '#6e7d4f', 0.35, 2.9, 0.2),
    box(0.9, 0.9, 0.2, '#d8d8d8', -1.0, 2.9, 3.2),
  )
  beret.rotation.z = -0.13
  // Stylised blocky bullpup rifle (silhouette only), carried across the chest
  const rc = '#5b5e68'
  const rd = '#34353c'
  const rifle = group(
    box(0.9, 1.3, 3.0, rc, 0, 0, -0.8),
    box(0.9, 1.5, 0.6, rd, 0, -0.1, -2.5),
    box(0.7, 0.7, 1.8, rc, 0, 0.05, 1.5),
    box(0.35, 0.35, 2.4, rd, 0, 0.15, 3.0),
    box(0.5, 0.5, 0.4, rd, 0, 0.15, 4.3),
    box(0.45, 0.5, 2.6, rd, 0, 0.9, -0.5),
    box(0.7, 1.5, 0.9, rd, 0, -1.2, -1.6),
    box(0.6, 1.0, 0.6, rd, 0, -0.9, 0.6),
  )
  const flash = group(box(0.9, 0.9, 0.9, '#ffd43b', 0, 0.15, 5.0), box(0.4, 0.4, 0.9, '#fff9db', 0, 0.15, 5.7))
  flash.visible = false
  rifle.add(flash)
  rifle.userData.flash = flash
  rifle.position.set(0, 7.0, 3.4)
  rifle.rotation.set(0, 0.6, -0.25)
  rifle.scale.setScalar(1.15)
  body.add(bag, hood, rifle)
  head.add(beret)
  const acc = { bag, hood, beret }

  // Hand-held props (built upright, origin at the hand)
  const hotwheels = group(
    box(1.2, 0.5, 2.4, '#e03131', 0, 0.5, 0.4),
    box(0.9, 0.4, 1.1, '#ffa8a8', 0, 0.95, 0.2),
    box(0.35, 0.1, 2.3, '#ffd43b', 0, 0.78, 0.4),
    box(0.35, 0.5, 0.5, '#1b1b1b', -0.7, 0.3, 1.2),
    box(0.35, 0.5, 0.5, '#1b1b1b', 0.7, 0.3, 1.2),
    box(0.35, 0.5, 0.5, '#1b1b1b', -0.7, 0.3, -0.4),
    box(0.35, 0.5, 0.5, '#1b1b1b', 0.7, 0.3, -0.4),
  )
  const kendamaBall = new THREE.Group()
  kendamaBall.position.set(0, 3.1, 0)
  kendamaBall.add(box(0.1, 2.2, 0.1, '#f1f3f5', 0, -1.1, 0), box(0.9, 0.9, 0.9, '#e03131', 0, -2.4, 0))
  const kendama = group(
    box(0.5, 3.0, 0.5, '#d9a066', 0, 1.5, 0),
    box(1.8, 0.45, 0.8, '#c98a4b', 0, 3.1, 0),
    box(1.3, 0.4, 0.7, '#c98a4b', 0, 1.7, 0),
    kendamaBall,
  )
  const floorballStick = group(
    box(0.35, 9.5, 0.35, '#3d4249', 0, -0.25, 0),
    box(0.42, 2.5, 0.42, '#2b2f34', 0, 3.2, 0),
    box(0.4, 1.2, 2.4, '#d2ff1a', 0, -5.2, 0.9),
  )
  floorballStick.rotation.x = -0.45
  const floorball = group(floorballStick)
  const multimeter = group(
    box(2.2, 3.4, 0.9, '#f2c94c', 0, 1.8, 0.2),
    box(1.5, 0.9, 0.12, '#b2f2bb', 0, 2.8, 0.72),
    box(1.0, 1.0, 0.14, '#212529', 0, 1.5, 0.72),
    box(0.12, 0.5, 0.16, '#e03131', 0, 1.7, 0.82),
    box(0.15, 3.0, 0.15, '#e03131', -0.7, -1.4, 0.6),
    box(0.15, 3.0, 0.15, '#212529', 0.7, -1.4, 0.6),
  )
  const props = { hotwheels, kendama, floorball, multimeter }
  armL.userData.anchor.add(hotwheels, kendama, floorball, multimeter)

  // Two-handed: open laptop held in front of the chest
  const lid = new THREE.Group()
  lid.position.set(0, 5.5, 2.2)
  lid.rotation.x = -0.25
  lid.add(box(3.6, 2.5, 0.18, '#868e96', 0, 1.25, 0), box(0.8, 0.8, 0.1, '#f8f9fa', 0, 1.3, 0.12))
  const laptop = group(box(3.6, 0.25, 2.6, '#adb5bd', 0, 5.4, 3.4), lid)
  body.add(laptop)
  props.laptop = laptop
  props.rifle = rifle

  // Outfit details, one group per outfit (wearer's left chest is +x)
  const baby = group(box(0.5, 1.5, 0.14, '#adb5bd', 0.7, 7.2, 1.22), box(0.5, 1.5, 0.14, '#adb5bd', 1.5, 7.2, 1.22), box(1.5, 0.9, 0.14, '#adb5bd', 1.1, 6.4, 1.22))
  const kinder = group(
    (() => { const v = box(4.6, 4.0, 2.6, '#fff', 0, 6.3, 0); v.material = tartan; return v })(),
    box(1.3, 1.0, 0.25, '#dff030', -1.0, 8.7, 1.35),
    box(1.3, 1.0, 0.25, '#dff030', 1.0, 8.7, 1.35),
    box(0.4, 0.4, 0.15, '#1f7a3a', 0.5, 7.7, 1.38),
    box(0.4, 0.4, 0.15, '#1f7a3a', 0.5, 6.8, 1.38),
    box(0.4, 0.4, 0.15, '#1f7a3a', 0.5, 5.9, 1.38),
    box(0.9, 0.5, 0.15, '#ffffff', 1.4, 7.6, 1.38),
  )
  const primary = group(
    box(3.4, 0.5, 2.7, '#d0e4fa', 0, 9.0, 0),
    box(4.5, 0.25, 2.5, '#1c2b4a', 0, 4.12, 0),
    box(0.3, 3.4, 0.1, '#8fb4e3', 0, 7.0, 1.22),
    box(1.0, 1.0, 0.15, '#ffffff', 1.2, 7.8, 1.25),
    box(0.5, 0.5, 0.2, '#2b59c3', 1.2, 7.8, 1.3),
  )
  const secondary = group(
    box(0.9, 4.6, 2.5, '#0b5d3a', -1.78, 6.5, 0),
    box(0.9, 4.6, 2.5, '#0b5d3a', 1.78, 6.5, 0),
    box(3.6, 0.9, 2.7, '#0b5d3a', 0, 8.95, 0),
    box(3.7, 0.14, 2.75, '#ffffff', 0, 8.78, 0),
    box(3.7, 0.14, 2.75, '#ffffff', 0, 8.55, 0),
    box(0.9, 2.2, 0.12, '#f1f3f5', 0, 7.9, 1.22),
    box(0.3, 0.3, 0.15, '#adb5bd', 0, 8.4, 1.3),
    box(0.3, 0.3, 0.15, '#adb5bd', 0, 7.9, 1.3),
    box(0.3, 0.3, 0.15, '#adb5bd', 0, 7.4, 1.3),
    box(0.7, 0.7, 0.15, '#ffffff', 0.85, 5.5, 1.25),
    box(0.4, 0.4, 0.2, '#2f9e44', 0.85, 5.5, 1.3),
    box(0.45, 3.2, 0.14, '#212529', -1.0, 7.2, 1.34),
    box(0.45, 3.2, 0.14, '#212529', 1.0, 7.2, 1.34),
  )
  // backpack straps (the striped tee itself is a texture on the torso)
  const casual = group(
    box(0.5, 4.2, 0.14, '#111114', -1.4, 6.9, 1.27),
    box(0.5, 4.2, 0.14, '#111114', 1.4, 6.9, 1.27),
  )
  // webbing vest, pouches and belt over camo
  const ns = group(
    box(4.7, 3.0, 2.7, '#4a5a33', 0, 6.9, 0),
    box(1.2, 1.0, 0.5, '#3a4727', -1.3, 6.1, 1.5),
    box(1.2, 1.0, 0.5, '#3a4727', 0, 6.1, 1.5),
    box(1.2, 1.0, 0.5, '#3a4727', 1.3, 6.1, 1.5),
    box(4.6, 0.4, 2.6, '#1b1b1b', 0, 4.3, 0),
    box(1.1, 0.5, 0.15, '#e9ecef', 1.2, 8.1, 1.4),
  )
  const deco = { baby, kinder, primary, secondary, casual, ns }
  body.add(baby, kinder, primary, secondary, casual, ns)

  const platform = box(13, 1, 9, '#fff', 0, -0.5, 0)
  const rim = box(13.8, 0.7, 9.8, '#1b1b1b', 0, -1.15, 0)
  root.add(platform, rim)

  // Floorball that flies off during the secondary-school reaction
  const shotBall = box(0.9, 0.9, 0.9, '#f8f9fa', 0, 0.6, 5)
  shotBall.visible = false
  root.add(shotBall)

  return { root, body, head, torso, props, kendamaBall, shotBall, legs: [legL, legR], arms: [armL, armR], skull, hairGroup, hairTop, hairBack, hairFront, hairSides: [hairSideL, hairSideR], pacifier, facepaint, acc, deco, platform }
}

export default function Character3D({ stages, index }) {
  const canvasRef = useRef(null)
  const apiRef = useRef(null)
  const [failed] = useState(() => !webglOk())
  const [bubble, setBubble] = useState(null)
  const bubbleTimer = useRef(0)

  const poke = () => {
    const say = apiRef.current?.react()
    if (!say) return
    setBubble({ say, key: Date.now() })
    clearTimeout(bubbleTimer.current)
    bubbleTimer.current = setTimeout(() => setBubble(null), 1900)
  }
  useEffect(() => () => clearTimeout(bubbleTimer.current), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
    renderer.setPixelRatio(1)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(stages[0].look.bg)
    scene.add(new THREE.AmbientLight('#ffffff', 1.5))
    const sun = new THREE.DirectionalLight('#ffffff', 2.2)
    sun.position.set(6, 14, 12)
    scene.add(sun)

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200)
    camera.position.set(0, 9, 47)
    camera.lookAt(0, 6.6, 0)

    const tartan = tartanMaterial()
    const camo = camoMaterial()
    const stripe = stripeMaterial(1.5)
    const stripeSleeve = stripeMaterial(1)
    const facePaint = facePaintTexture()
    const rig = buildRig(tartan, facePaint)
    scene.add(rig.root)

    const L0 = stages[0].look
    const cur = {
      s: L0.scale, h: L0.head,
      bg: new THREE.Color(L0.bg), platform: new THREE.Color(L0.platform),
      top: new THREE.Color(L0.top), sleeve: new THREE.Color(L0.sleeve ?? L0.top),
      bottom: new THREE.Color(L0.bottom), shoe: new THREE.Color(L0.shoe),
      hair: new THREE.Vector3(...L0.hair),
    }
    let tgt = L0
    let pop = 0
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let curId = stages[0].id
    let react = null

    const applyFlags = (L) => {
      const outfit = L.outfit ?? 'plain'
      const tartanOn = outfit === 'kinder'
      const camoOn = outfit === 'ns'
      const stripeOn = outfit === 'casual'

      rig.hairBack.visible = !!L.hairBack
      rig.hairSides.forEach((m) => (m.visible = !!L.hairSides))
      rig.hairGroup.scale.set(L.hairW ?? 1, 1, L.hairW ?? 1)
      if (L.fringe) {
        const [fh, topY, depth] = L.fringe
        rig.hairFront.visible = true
        rig.hairFront.scale.set(1, fh, depth)
        rig.hairFront.position.set(0, topY - fh / 2, 2.05 + depth / 2)
      } else {
        rig.hairFront.visible = false
      }
      rig.pacifier.visible = !!L.pacifier
      rig.facepaint.visible = !!L.facepaint

      Object.entries(rig.acc).forEach(([k, m]) => (m.visible = L.accessories.includes(k)))
      Object.entries(rig.props).forEach(([k, g]) => (g.visible = k === L.prop))
      rig.arms[0].userData.anchor.scale.setScalar(L.propScale ?? 1)
      rig.acc.bag.material.color.set(L.extra)
      const [bx, by, bz, bY] = L.bag ?? [1, 1, 1, 6.6]
      rig.acc.bag.scale.set(bx, by, bz)
      rig.acc.bag.position.y = bY
      rig.acc.beret.children.slice(0, 1).forEach((c) => c.material.color.set(L.extra))

      Object.entries(rig.deco).forEach(([k, g]) => (g.visible = k === outfit))
      rig.torso.material = camoOn ? camo : stripeOn ? stripe : rig.torso.userData.base
      rig.legs.forEach((leg) => {
        const { upper, lower, sock, lace } = leg.userData
        upper.material = tartanOn ? tartan : camoOn ? camo : upper.userData.base
        lower.material = tartanOn ? tartan : camoOn && !L.boots ? camo : lower.userData.base
        lower.userData.skin = !!L.shorts
        lower.userData.boots = !!L.boots
        const wx = L.wide ? 1.3 : 1
        const wz = L.wide ? 1.15 : 1
        upper.scale.set(wx, 1, wz)
        lower.scale.set(wx, 1, wz)
        sock.visible = !!L.socks
        lace.visible = !!L.lace
        if (L.lace) lace.material.color.set(L.lace)
      })
      const sl = L.sleeveLen ?? 3.2
      rig.arms.forEach((a) => {
        const { sleeve, pipe, watch } = a.userData
        sleeve.material = camoOn ? camo : stripeOn ? stripeSleeve : sleeve.userData.base
        sleeve.scale.y = sl / 3.2
        sleeve.position.y = -sl / 2
        pipe.position.y = -sl + 0.12
        pipe.visible = outfit === 'primary'
        watch.visible = !!L.watch
      })
    }
    applyFlags(L0)

    const setStage = (i) => {
      const L = stages[i].look
      if (L === tgt) return
      tgt = L
      curId = stages[i].id
      endReact()
      applyFlags(L)
      pop = 1
    }
    let proneT = 0
    const endReact = () => {
      if (!react) return
      react = null
      rig.pacifier.scale.setScalar(1)
      rig.body.rotation.set(0, 0, 0)
      rig.head.rotation.set(0, 0, 0)
      rig.props.rifle.position.set(0, 7.0, 3.4)
      rig.props.rifle.rotation.set(0, 0.6, -0.25)
      rig.props.rifle.userData.flash.visible = false
      proneT = 0
      rig.shotBall.visible = false
      rig.props.rifle.visible = tgt.prop === 'rifle'
    }
    const startReact = () => {
      const r = REACTS[curId]
      if (!r || react) return null
      if (!reduce) react = { id: curId, age: 0, dur: r.dur }
      return r.say
    }
    apiRef.current = { setStage, react: startReact }

    const resize = () => {
      const w = canvas.clientWidth || 300
      const h = canvas.clientHeight || 360
      renderer.setSize(Math.max(1, Math.floor(w / PIX)), Math.max(1, Math.floor(h / PIX)), false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const clock = new THREE.Clock()
    let raf
    const tmp = new THREE.Color()
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const k = 1 - Math.exp(-dt * 7)

      cur.s += (tgt.scale - cur.s) * k
      cur.h += (tgt.head - cur.h) * k
      cur.bg.lerp(tmp.set(tgt.bg), k)
      cur.platform.lerp(tmp.set(tgt.platform), k)
      cur.top.lerp(tmp.set(tgt.top), k)
      cur.sleeve.lerp(tmp.set(tgt.sleeve ?? tgt.top), k)
      cur.bottom.lerp(tmp.set(tgt.bottom), k)
      cur.shoe.lerp(tmp.set(tgt.shoe), k)
      cur.hair.lerp(new THREE.Vector3(...tgt.hair), k)

      scene.background.copy(cur.bg)
      rig.platform.material.color.copy(cur.platform)
      rig.torso.userData.base.color.copy(cur.top)
      rig.arms.forEach((a) => a.userData.sleeve.userData.base.color.copy(cur.sleeve))
      rig.acc.hood.material.color.copy(cur.top)
      rig.legs.forEach((leg) => {
        const { upper, lower, shoe } = leg.userData
        upper.userData.base.color.copy(cur.bottom)
        lower.userData.base.color.set(lower.userData.skin ? SKIN : lower.userData.boots ? cur.shoe : cur.bottom)
        shoe.material.color.copy(cur.shoe)
      })

      rig.body.scale.setScalar(cur.s)
      rig.head.scale.setScalar(cur.h)
      rig.head.position.y = 9 * cur.s + 2.5 * cur.h
      rig.hairTop.scale.set(cur.hair.x, cur.hair.y, cur.hair.z)
      rig.hairTop.position.y = 2.5 + 0.7 * cur.hair.y

      const swing = reduce ? 0 : Math.sin(t * 5) * 0.6
      rig.legs[0].rotation.x = swing
      rig.legs[1].rotation.x = -swing
      const pose = POSES[tgt.prop]
      rig.arms.forEach((arm, i) => {
        const p = pose?.[i]
        if (p) arm.rotation.set(p[0], p[1], p[2])
        else arm.rotation.set(i === 0 ? -swing : swing, 0, 0)
      })
      if (react) {
        react.age += dt
        const a = react.age
        const d = react.dur
        const e = Math.max(0, Math.min(1, a / 0.18, (d - a) / 0.22))
        const aim = (arm, x, y, z) => arm.rotation.set(arm.rotation.x + (x - arm.rotation.x) * e, y, arm.rotation.z + (z - arm.rotation.z) * e)
        const [armL, armR] = rig.arms
        if (react.id === 'baby') {
          rig.pacifier.scale.setScalar(1 + 0.35 * Math.abs(Math.sin(a * 16)) * e)
          rig.head.scale.y *= 1 - 0.07 * Math.sin(a * 16) * e
          aim(armL, -0.4, 0, 0.6 + Math.sin(a * 14) * 0.3)
          aim(armR, -0.4, 0, -(0.6 + Math.sin(a * 14 + 1) * 0.3))
        } else if (react.id === 'kindergarten') {
          aim(armL, -1.3 + Math.sin(a * 12) * 0.9, 0, 0.1 + Math.cos(a * 12) * 0.6)
        } else if (react.id === 'primary') {
          aim(armL, -1.3 + Math.sin(a * 9) * 0.5, 0, 0.1)
        } else if (react.id === 'secondary') {
          // wind up, snap through, follow through, and the ball flies off
          const w = Math.min(1, a / 0.5)
          const s = Math.max(0, Math.min(1, (a - 0.5) / 0.2))
          const f = Math.max(0, (a - 0.7) / (d - 0.7))
          const twist = a < 0.5 ? -0.9 * w : a < 0.7 ? -0.9 + 1.9 * s : 1 - f
          const swingX = a < 0.5 ? -0.5 + 0.8 * w : a < 0.7 ? 0.3 - 1.5 * s : -1.2 + 0.7 * f
          rig.body.rotation.y = twist * e
          aim(armL, swingX, 0, 0.2)
          const t2 = a - 0.62
          rig.shotBall.visible = t2 > 0 && t2 < 0.95
          if (rig.shotBall.visible) {
            rig.shotBall.position.set(-1 + t2 * 3, 0.6 + Math.sin(Math.min(1, t2 * 1.4) * Math.PI) * 3.5, 5 + t2 * 22)
          }
        } else if (react.id === 'poly') {
          aim(armL, -2.0 + Math.sin(a * 18) * 0.08, 0, 0.15)
        } else if (react.id === 'ns') {
          // drop prone, fire three bursts with recoil and muzzle flash, then stand back up
          const sm = Math.max(0, Math.min(1, a / 0.45, (d - a) / 0.45))
          proneT = sm * sm * (3 - 2 * sm)
          const rf = rig.props.rifle
          rig.body.rotation.x = 1.5 * proneT
          rf.rotation.set(-1.5708 * proneT, 0.6 * (1 - proneT), -0.25 * (1 - proneT))
          rf.position.set(0, 7 + 7 * proneT, 3.4 - 0.4 * proneT)
          aim(armL, -2.75, 0, 0.3)
          aim(armR, -2.9, 0, -0.35)
          rig.head.rotation.x = 0.25 * proneT
          const shooting = a > 0.7 && a < d - 0.55
          const beat = (a - 0.7) * 7
          const kick = shooting ? Math.max(0, 1 - ((beat % 1) * 4)) : 0
          rf.userData.flash.visible = shooting && kick > 0.45 && Math.floor(beat) % 4 !== 3
          rf.position.z -= kick * 0.5 * proneT
          rig.legs[0].rotation.x = 0
          rig.legs[1].rotation.x = 0
        } else if (react.id === 'uni') {
          aim(armL, -1.1 + Math.sin(a * 30) * 0.22, 0, 0.3)
          aim(armR, -1.15 + Math.sin(a * 30 + Math.PI) * 0.22, 0, -0.3)
          rig.head.rotation.x = 0.12 * Math.sin(a * 6) * e
        }
        if (a >= d) endReact()
      }
      const an = rig.arms[0].userData.anchor
      an.rotation.set(-rig.arms[0].rotation.x, 0, -rig.arms[0].rotation.z)
      rig.kendamaBall.rotation.z = react?.id === 'primary' ? Math.sin(react.age * 13) * 1.5 : reduce ? 0.2 : Math.sin(t * 3.2) * 0.55
      const bob = reduce ? 0 : Math.abs(Math.sin(t * 5)) * 0.25 * (1 - proneT)
      rig.body.position.y = bob + proneT * 2.0
      rig.body.position.z = -10 * proneT
      rig.head.position.y += bob
      {
        // the head is not a child of the body, so carry it along when the body tips over
        const th = 1.5 * proneT
        const hy = rig.head.position.y
        rig.head.position.y = proneT * 2.0 + hy * Math.cos(th)
        rig.head.position.z = hy * Math.sin(th) - 6 * proneT
      }
      rig.root.rotation.y = (reduce ? 0.3 : Math.sin(t * 0.7) * 0.5) * (1 - proneT) + 1.2 * proneT

      pop = Math.max(0, pop - dt * 2.2)
      const bounce = Math.sin(pop * Math.PI)
      rig.root.scale.setScalar((1 + bounce * 0.15) * (1 - 0.18 * proneT))
      rig.root.position.y = bounce * 1.6

      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          m?.map?.dispose()
          m?.dispose()
        })
        o.userData?.base?.dispose?.()
      })
      ;[tartan, camo, stripe, stripeSleeve, facePaint].forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
      renderer.dispose()
      apiRef.current = null
    }
  }, [stages])

  useEffect(() => {
    apiRef.current?.setStage(index)
  }, [index])

  return (
    <div className="viewer">
      {failed ? (
        <div className="viewer-fallback">Your browser can't do WebGL, so the pixel me is on a break.</div>
      ) : (
        <canvas
          ref={canvasRef}
          className="pixel-canvas"
          aria-label={`Pixel 'Afif at the ${stages[index].title} stage`}
          onClick={poke}
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && poke()}
        />
      )}
      {bubble && (
        <div className="speech" key={bubble.key} aria-live="polite">
          {bubble.say}
        </div>
      )}
      <div className="viewer-label">{stages[index].title}</div>
    </div>
  )
}
