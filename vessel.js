import { Vector3, Euler, Matrix4 } from 'three'

const boat = document.createElement('canvas')
boat.width = 288
boat.height = 132
const pen = boat.getContext('2d')
const { sin, cos, exp, pow } = Math
// A shared low-frequency swell under the much shorter ripples.
export function swell(x, y, t) {
  return (
    0.42 * sin(0.049 * x + 0.096 * y - t * 1.28) +
    0.32 * sin(0.021 * x - 0.133 * y + t * 1.78) +
    0.18 * cos(0.081 * x + 0.037 * y - t * 0.97)
  )
}
// A shallow turn across the channel, in the gap between piers 4 and 5.
// The camera foreshortens the upriver leg. Speed increases in screen space.
export function route(t) {
  const u = t / 179 + 0.17
  const v = u - Math.floor(u)
  const f = (0.79 * v) / (1 - 0.21 * v)
  const x = 1760 - 2130 * f
  const turn = Math.max(0, Math.min(1, (947 - x) / 260))
  const y =
    590 +
    (1760 - x) * 0.095 +
    4 * sin(f * 6.8) +
    1.6 * sin(f * 13.3) +
    turn * turn * (3 - 2 * turn) * 25
  return { x, y, f }
}
function hull(t, n, x, y, scale) {
  const night = n === 2
  const ambient = exp(-(((x - 1350) / 99) ** 2))
  const bow = swell(x - 20, y + 1, t),
    stern = swell(x + 20, y - 1, t)
  const pitch = (stern - bow) * 0.021 + 0.004 * sin(t * 1.7)
  const roll = (swell(x, y + 6, t) - swell(x, y - 6, t)) * 0.061
  const heading = 0.2 + 0.11 * sin(0.021 * t - 0.6) + 0.042 * sin(0.113 * t)
  const frame = new Matrix4().makeRotationFromEuler(
    new Euler(0.2 + (y - 600) * 0.00073 + roll, heading, -pitch, 'XYZ'),
  )
  const G = pen
  G.setTransform(1, 0, 0, 1, 0, 0)
  G.clearRect(0, 0, 288, 132)
  G.translate(144, 95)
  G.scale(10, 10)
  const parts = []
  const point = (a, b, c) => new Vector3(a, b, c).applyMatrix4(frame)
  function face(col, ...v) {
    const pts = v.map((p) => point(...p))
    parts.push([pts.reduce((s, p) => s + p.z, 0) / pts.length, col, pts])
  }
  function box(a, b, c, w, h, d, front, roof, end) {
    face(front, [a, b, c + d], [a + w, b, c + d], [a + w, b + h, c + d], [a, b + h, c + d])
    face(roof, [a, b + h, c], [a + w, b + h, c], [a + w, b + h, c + d], [a, b + h, c + d])
    face(end, [a, b, c], [a, b + h, c], [a, b + h, c + d], [a, b, c + d])
  }
  const lacquer = night ? '#0b1220' : '#282a2d',
    metal = night ? '#354256' : '#938875',
    edge = night ? '#75848a' : '#e5cda7'
  const side = night ? '#232832' : '#67564c',
    roof = night ? '#4b4b4a' : n === 1 ? '#c59561' : '#91857d'
  const frameTop = night ? '#564b3c' : '#c8b79a'
  const sections = [
    [-11, 0, 1.95],
    [-9, 1.58, 1.55],
    [-6, 2.45, 1.35],
    [5, 2.48, 1.32],
    [9.7, 2.05, 1.56],
  ]
  for (let j = 1; j < sections.length; j++) {
    const [a, z, h] = sections[j - 1],
      [b, v, k] = sections[j]
    face(side, [a, h, -z], [b, k, -v], [b, k, v], [a, h, z])
    face(
      lacquer,
      [a, h, z],
      [b, k, v],
      [b - 0.2, 0.03, v * 0.82],
      [a + (j === 1 ? 1.75 : 0), 0.05, z * 0.82],
    )
    face(night ? '#664b3a' : '#b76835', [a, h, z], [b, k, v], [b, k - 0.17, v], [a, h - 0.17, z])
  }
  box(-6.45, 1.35, -2, 13.55, 2.48, 4, side, metal, metal)
  box(-6.85, 3.82, -2.36, 14.75, 0.19, 4.72, frameTop, roof, edge)
  box(-5.72, 4, -1.45, 3.7, 1.08, 2.9, side, metal, metal)
  box(-5.96, 5.05, -1.55, 4.26, 0.16, 3.1, frameTop, roof, edge)
  box(-5.5, 4.19, 1.46, 3.1, 0.68, 0.04, night ? '#d8ad6e' : '#24252c', metal, metal)
  for (let i = 0; i < 9; i++) {
    const glass = night
      ? ['#ecbe81', '#856342', '#2e3031', '#fac686', '#b08055'][i % 5]
      : ['#343239', '#201f24', '#52423d'][i % 3]
    box(-6.18 + i * 1.45, 2.02, 2.04, 1.22, 1.34, 0.06, glass, side, side)
  }
  for (let i = 0; i < 8; i++) box(-7 + i * 2.23, 1.34, 2.25, 0.071, 0.94, 0.07, metal, metal, metal)
  box(-7.2, 2.2, 2.28, 16.35, 0.062, 0.06, metal, edge, metal)
  box(-3.2, 5.2, 0, 0.094, 1.4, 0.09, metal, edge, metal)
  box(7.38, 1.5, 0, 0.088, 4.65, 0.08, metal, edge, metal)
  // Short tapered cloth strips share a pinned leading edge at the stern.
  const gust = 0.75 + 0.22 * sin(t * 2.1) + 0.13 * sin(t * 4.31)
  function cloth(u, j) {
    const cycle = 8.6 * u - 7.2 * t + 0.62 * sin(3 * t)
    return [
      7.45 + 2.63 * u * (0.86 + 0.12 * gust),
      6.05 -
        j * 0.403 -
        u * 0.24 +
        0.36 * u * gust * sin(cycle + j * 0.34) +
        0.13 * u * cos((4 * cycle) / 3),
      0.49 * gust * u * cos(cycle),
    ]
  }
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 3; j++) {
      const a = i / 11,
        b = (i + 1) / 11
      face(
        (night ? ['#ab532c', '#a6a29b', '#245147'] : ['#d26730', '#e4d6c4', '#305442'])[j],
        cloth(a, j),
        cloth(b, j),
        cloth(b, j + 1),
        cloth(a, j + 1),
      )
    }
  for (const [, col, pts] of parts.sort((a, b) => a[0] - b[0])) {
    G.beginPath()
    for (const p of pts) G.lineTo(p.x, -p.y)
    G.closePath()
    G.fillStyle = col
    G.fill()
    G.strokeStyle = col
    G.lineWidth = 0.036
    G.stroke()
  }
  if (night) {
    for (const p of [point(-3.15, 6.6, 0), point(8, 2.2, 1)]) {
      G.fillStyle = '#ffebbe'
      G.shadowBlur = 3.8
      G.shadowColor = '#ffd690'
      G.beginPath()
      G.arc(p.x, -p.y, 0.15, 0, Math.PI * 2)
      G.fill()
    }
  }
  G.shadowBlur = 0
  return { ambient, heave: 0.48 * (bow + stern), unit: scale / 10 }
}
export const vesselScale = (f, w) => (2.02 + f * 0.77) * Math.min(1.28, Math.max(1, 875 / w))
export function vessel(g, t, n, w) {
  const { x, y, f } = route(t)
  const scale = vesselScale(f, w)
  const { ambient, heave, unit } = hull(t, n, x, y, scale)
  g.save()
  g.translate(x, y + heave)
  g.fillStyle = '#070e19'
  g.globalAlpha = 0.34
  g.beginPath()
  g.ellipse(0, 1, scale * 10.2, 1.9, 0.01, 0, 2 * Math.PI)
  g.fill()
  for (let j = 0; j < 23; j++) {
    const z = swell(x, y + j * 6, t) * j * 0.18 + sin(4.71 * j + t * 3) * 0.81
    g.globalAlpha = (0.43 + 0.13 * ambient) * (1 - j / 23) ** 1.7
    g.drawImage(boat, 0, 93 - j * 3, 288, 3.7, -144 * unit + z, 1.3 + j, 288 * unit, 1.2)
    if (n === 2) {
      for (let b = -4; b <= 6; b += 2) {
        g.fillStyle = '#f4bd71'
        g.globalAlpha = (1 - j / 23) ** 2 * (0.24 + 0.19 * cos(j * 2.9 - t * 3 + b))
        g.fillRect(b * scale + z, 2 + j, 1.7 + sin(j + b + t), 0.95)
      }
    }
  }
  g.globalAlpha = 0.87 + 0.1 * ambient
  g.imageSmoothingQuality = 'high'
  g.drawImage(boat, -144 * unit, -95 * unit, 288 * unit, 132 * unit)
  for (let j = 0; j < 26; j++) {
    g.globalAlpha = 0.24 * (1 - j / 26) * (0.8 + 0.2 * sin(t * 3 + j))
    g.fillStyle = '#dedbd8'
    g.fillRect(-scale * 9 + j * 0.72, 1.3 + 0.44 * sin(j * 0.7 - t * 4), 1.35, 0.77)
  }
  g.restore()
}
