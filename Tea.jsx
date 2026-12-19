import React, { useRef, useEffect, useState } from 'react'
import { MathUtils } from 'three'
const { sin, cos, PI, asin } = Math
const { clamp, smoothstep } = MathUtils
let artwork
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
// The label is inked in cylindrical UV space before it is wrapped around the tin.
function print() {
  const g = canvas(2640, 1080)
  let seed = 3929
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#214236'
  g.fillRect(0, 0, 2640, 1080)
  g.translate(1320, 0)
  g.textAlign = 'center'
  function type(text, font, y, spacing = 0, c = '#fff1c6') {
    g.fillStyle = c
    g.font = font
    g.letterSpacing = spacing + 'px'
    g.fillText(text, 0, y)
  }
  type('E S T A T E   T E A S', '500 21px Arial', 103, 4)
  g.fillStyle = '#e8b463'
  g.beginPath()
  g.arc(0, 624, 100, 0, 2 * PI)
  g.fill()
  for (let k = 0; k < 6; k++) {
    g.beginPath()
    g.moveTo(-1320, 1100)
    for (let x = -1320; x <= 1320; x += 2) {
      let y =
        621 +
        k * 44 +
        sin(0.0068 * x + 4 * k) * 55 +
        sin(0.017 * x + 4 * k) * 18 +
        cos(0.033 * x + 3 * k) * 8 +
        random() * 6
      g.lineTo(x, y)
    }
    g.lineTo(1320, 1100)
    g.closePath()
    g.fillStyle = ['#bb9450', '#9e884a', '#6d794e', '#415e42', '#2c4e38', '#133429'][k]
    g.fill()
    g.save()
    g.clip()
    g.strokeStyle = 'rgba(250,228,158,.36)'
    g.lineWidth = 1
    for (let i = 0; i < 60; i++) {
      g.beginPath()
      const y = 503 + i * 9 + k * 30
      g.moveTo(-1320, y)
      for (let x = -1320; x < 1320; x += 5)
        g.lineTo(
          x,
          y + sin(0.007 * x + 4 * k + 0.01 * i) * 56 + sin(x * 0.017 + k * 4) * 14 + random() * 1.5,
        )
      g.stroke()
    }
    g.restore()
  }
  type('First', '151px Georgia,serif', 284, -7)
  type('Light', 'italic 156px Georgia,serif', 410, -8)
  type('A S S A M   •   I N D I A', '500 17px Arial', 494, 2)
  type('ORGANIC BLACK TEA', '500 24px Arial', 968, 5)
  type('WHOLE LEAF     /     100 g', '500 16px Arial', 1019, 4)
  for (let i = 0; i < 195000; i++) {
    g.fillStyle = random() > 0.5 ? '#ffe4a51c' : '#0a100f33'
    g.fillRect((random() - 0.5) * 2640, random() * 1080, 1 + random() * 2, 1.3)
  }
  return g.canvas
}
function gradient(g, x, y, x1, y1, colors) {
  const m = g.createLinearGradient(x, y, x1, y1)
  for (let [i, c] of colors) m.addColorStop(i, c)
  return m
}
function ellipse(g, x, y, rx, ry, color) {
  g.fillStyle = color
  g.beginPath()
  g.ellipse(x, y, rx, ry, 0, 0, 2 * PI)
  g.fill()
}
const brass = [
  [0, '#55381d'],
  [0.025, '#dfbc83'],
  [0.06, '#988365'],
  [0.14, '#c49452'],
  [0.28, '#f3ce8e'],
  [0.38, '#ffeab9'],
  [0.45, '#e6b075'],
  [0.64, '#b57f48'],
  [0.82, '#755231'],
  [0.91, '#432e1d'],
  [0.965, '#9c7446'],
  [1, '#312416'],
]
function tin(g, angle, tilt) {
  artwork ??= print()
  const R = 360,
    top = -458,
    base = 456,
    b = tilt * R
  const metal = gradient(g, -R, 0, R, 0, brass)
  // Rolled lower lip, foil wrap and shallow lid with elliptical bevels.
  ellipse(g, 0, base + 4, R, b + 4, metal)
  for (let x = -R; x < R; x++) {
    const a = asin((x + 0.5) / R),
      z = cos(a)
    const u = 1320 + ((a + angle) * 2640) / (2 * PI)
    const width = Math.min(30, 2640 / (2 * PI * R * z))
    g.drawImage(artwork, u - width / 2, 0, width, 1080, x, top + b * z, 1.05, base - top)
  }
  g.save()
  g.beginPath()
  g.ellipse(0, base, R, b, 0, 0, PI)
  g.lineTo(-R, top)
  g.lineTo(R, top)
  g.closePath()
  g.clip()
  g.fillStyle = gradient(g, -R, 0, R, 0, [
    [0, '#080e0cb5'],
    [0.035, '#fff2e115'],
    [0.12, '#f5dbb32c'],
    [0.29, '#ffecbc13'],
    [0.5, '#00000008'],
    [0.71, '#000e0e55'],
    [0.9, '#000605bd'],
    [1, '#080b084a'],
  ])
  g.fillRect(-R, -520, 720, 1100)
  g.fillStyle = gradient(g, 0, top, 0, base + 30, [
    [0, '#00000088'],
    [0.21, '#09080703'],
    [0.74, '#00000000'],
    [1, '#02120d55'],
  ])
  g.fillRect(-R, -520, 720, 1100)
  g.restore()
  const y = top - 56
  ellipse(g, 0, top + 12, R + 2, b, '#060a08')
  ellipse(g, 0, top + 6, R + 4, b, metal)
  g.fillStyle = metal
  g.fillRect(-R - 4, y, 2 * R + 8, top + 6 - y)
  ellipse(g, 0, y + 2, R + 4, b + 2, '#674626')
  ellipse(g, 0, y, R + 4, b + 2, '#e2bd80')
  const lid = gradient(g, -R, y - b, R, y + b, [
    [0, '#ffe6ac'],
    [0.3, '#e8c68c'],
    [0.82, '#a97844'],
    [1, '#9a6e3e'],
  ])
  ellipse(g, 0, y, R, b, lid)
  ellipse(g, 0, y, R - 12, b * 0.94, '#8a6132')
  ellipse(g, 0, y + 2, R - 14, b * 0.91, '#ffe4a2')
  ellipse(g, 0, y + 4, R - 15, b * 0.9, lid)
  g.lineWidth = 1.5
  g.strokeStyle = '#56381977'
  for (const i of [9, 47, 50]) {
    g.beginPath()
    g.ellipse(0, y + i, R + 3, b, 0, 0, PI)
    g.stroke()
  }
}
export function Product({ progress, small = false }) {
  const ref = useRef()
  useEffect(() => {
    const g = ref.current.getContext('2d')
    let prev = -1,
      raf
    function draw() {
      let t = progress?.current || 0
      if (progress) raf = requestAnimationFrame(draw)
      if (t === prev) return
      prev = t
      const a = smoothstep(t, 0.1, 0.43),
        b = smoothstep(t, 0.58, 0.94)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, 1100, 1320)
      g.translate(550, 670 + 70 * a - 40 * b)
      let scale = 1.08 - 0.28 * a + 0.24 * b
      if (small) scale = 1.06
      g.scale(scale, scale)
      const spin = small
        ? 0.065
        : -0.34 + 0.38 * smoothstep(t, 0, 0.18) + 0.42 * sin(a * PI) - 0.55 * sin(b * PI)
      g.rotate((-0.145 * (1 - a) + 0.16 * b) * (small ? 0.52 : 1))
      tin(g, spin, 0.21 - 0.08 * a + 0.16 * b)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [progress, small])
  return (
    <canvas
      width="1100"
      height="1320"
      ref={ref}
      role="img"
      aria-label="First Light tea tin with a gold lid and layers of illustrated hills"
    />
  )
}
const cuts = [
  [
    'Brand identity',
    'First Light',
    'An imagined Assam tea label. The sun rises over the hills on every tin.',
  ],
  [
    'E-commerce',
    'The shop',
    'A storefront built around the tea, its origin and the way you brew it.',
  ],
  [
    '3D & motion',
    'The launch',
    'One product model for the shop, campaign stills and a short launch film.',
  ],
]
export function Feature() {
  const track = useRef(),
    scene = useRef(),
    progress = useRef(0)
  const [current, set] = useState(0)
  const [reduced, reduce] = useState(
    () =>
      matchMedia('(prefers-reduced-motion: reduce), (max-height:550px) and (orientation:landscape)')
        .matches,
  )
  const [manual, select] = useState(0)
  useEffect(() => {
    const media = matchMedia(
      '(prefers-reduced-motion: reduce), (max-height:550px) and (orientation:landscape)',
    )
    const change = () => reduce(media.matches)
    media.addEventListener('change', change)
    let raf
    function update() {
      const box = track.current.getBoundingClientRect(),
        height = scene.current.offsetHeight
      const q = reduced ? manual / 2 : clamp(-box.top / Math.max(1, box.height - height), 0, 1)
      progress.current = q
      const style = scene.current.style
      const shop = smoothstep(q, 0.18, 0.39) - smoothstep(q, 0.61, 0.82),
        film = smoothstep(q, 0.6, 0.9)
      style.setProperty('--shop', shop)
      style.setProperty('--film', film)
      style.setProperty('--position', q)
      style.setProperty('--enter', reduced ? 1 : smoothstep(1 - box.top / innerHeight, 0, 0.94))
      set(q < 0.295 ? 0 : q < 0.72 ? 1 : 2)
    }
    function queue() {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    update()
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      media.removeEventListener('change', change)
    }
  }, [reduced, manual])
  function go(i) {
    if (reduced) {
      select(i)
      return
    }
    const box = track.current.getBoundingClientRect()
    window.scrollTo({
      top: scrollY + box.top + (box.height - scene.current.offsetHeight) * [0.04, 0.5, 0.98][i],
      behavior: 'smooth',
    })
  }
  return (
    <div className="trackStory" ref={track}>
      <div className="screening" ref={scene}>
        <div className="featureCanvas">
          <div className="golden" />
          <div className="frameShop">
            <div className="shopBar">
              <i>First Light</i>
              <span>Collection　 Our story　 Bag (0)</span>
            </div>
            <div className="shopText">
              <span>ASSAM / 01</span>
              <b>Black tea</b>
              <em>Whole leaf, 100 g</em>
              <span className="buy">Add to bag　＋</span>
            </div>
          </div>
          <div className="rimlight" />
          <div className="still">
            <Product progress={progress} />
          </div>
          <div className="titleCard" key={current}>
            <span>Studio concept　/　0{current + 1}</span>
            <h3>{cuts[current][1]}</h3>
            <p>{cuts[current][2]}</p>
          </div>
          <div className="chapters" role="group" aria-label="First Light concept chapters">
            {cuts.map(([name], i) => (
              <button key={name} onClick={() => go(i)} aria-pressed={i === current}>
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
