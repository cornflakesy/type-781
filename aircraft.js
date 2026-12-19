import { PerspectiveCamera, Vector3, Euler, MathUtils } from 'three'

// Project a swept-wing twinjet from a moving, slightly banking local frame.
// Aircraft dimensions are in metres. The near wing faces the observer.
const lens = new PerspectiveCamera(4.1, 1, 0.1, 1400)
lens.position.z = 720
lens.updateMatrixWorld()
const shells = [
  [-19, 0.2, 1.1],
  [-16, 0.93, 0.86],
  [-13, 1.56, 0.43],
  [-10, 1.98, 0.06],
  [-8, 2, 0],
  [10, 2, 0],
  [13, 1.93, -0.04],
  [15, 1.56, -0.3],
  [16, 1.12, -0.56],
  [17, 0.65, -0.64],
  [17.6, 0.22, -0.67],
]
const vertices = []
for (let j = 0; j < shells.length; j++) {
  let [x, r, z] = shells[j]
  vertices[j] = Array.from(
    { length: 20 },
    (_, i) =>
      new Vector3(x, z + r * Math.cos((i * Math.PI) / 10), r * Math.sin((i * Math.PI) / 10)),
  )
}
function light(g, [x, y], r, c) {
  g.save()
  g.translate(x, y)
  const m = g.createRadialGradient(0, 0, 0, 0, 0, 3.9 * r)
  m.addColorStop(0, c)
  m.addColorStop(0.29, c + '88')
  m.addColorStop(1, c + '00')
  g.fillStyle = m
  g.fillRect(-4 * r, -4 * r, 8 * r, 8 * r)
  g.fillStyle = c
  g.beginPath()
  g.arc(0, 0, r, 0, Math.PI * 2)
  g.fill()
  g.restore()
}
// Render at four samples per metre so lights and detail stay stable at a distance.
const pass = document.createElement('canvas')
pass.width = 192
pass.height = 96
const g = pass.getContext('2d')
export function jet(view, t, width, height) {
  // Angular motion comes from a straight, shallow climb across the river.
  // A level fly-by on an oblique track: the distance increases as the
  // aircraft turns away. Perspective determines angular size and velocity.
  const u = ((t + 9.3) % 25) - 11.45
  const range = 1 + 0.021 * u + 0.00042 * u * u
  const f = 0.5 + (0.0596 * u) / range
  if (f < -0.09 || f > 1.09) return
  const yaw = 0.245 + Math.atan((f - 0.5) * 0.72)
  const bank = 0.122 + 0.017 * Math.cos(u * 0.45)
  const rot = new Euler(bank, yaw, 0.026, 'ZYX')
  const px = MathUtils.clamp(width * 0.00111, 0.91, 1.56) / range
  const p = (v) => {
    const q = v.clone().applyEuler(rot).project(lens)
    return [q.x * 25.8, -q.y * 25.8]
  }
  const pt = (...a) => p(new Vector3(...a))
  function face(points, color) {
    g.beginPath()
    for (let i = 0; i < points.length; i++) g.lineTo(...points[i])
    g.closePath()
    g.fillStyle = color
    g.fill()
    g.strokeStyle = color
    g.lineWidth = 0.21
    g.stroke()
  }
  function wing(side) {
    const v = (x, y, z) => pt(x, y, z * side)
    face(
      [
        v(5, -0.6, 1),
        v(-5, 1, 16.7),
        v(-6, 1.25, 17.7),
        v(-7, 1, 16.7),
        v(-3, -0.8, 3),
        v(-2, -0.9, 1),
      ],
      side < 0 ? '#0b1520' : '#0a1120',
    )
    face([v(-5, 1, 16.7), v(-6, 2.85, 17.9), v(-7, 2.82, 17.9), v(-7, 1, 16.7)], '#79262b')
    face([v(-12, 0.53, 0.7), v(-17.6, 1.6, 6.2), v(-19, 1.5, 6.3), v(-16, 0.52, 0.6)], '#111827')
    face([v(3.9, 0, 5.6), v(4, -2, 5.6), v(1, -2, 5.6), v(0.5, 0, 5.6)], '#080f1c')
    const a = v(3.2, -2.1, 5.6),
      grad = g.createLinearGradient(a[0], a[1] - 1.36, a[0], a[1] + 1.36)
    grad.addColorStop(0, '#344457')
    grad.addColorStop(0.37, '#0c1522')
    grad.addColorStop(1, '#050b15')
    g.beginPath()
    g.ellipse(...a, 2.52, 1.32, -0.05, 0, 6.29)
    g.fillStyle = grad
    g.fill()
    g.beginPath()
    g.ellipse(...v(5, -2.1, 5.6), 0.51, 1.18, -0.03, 0, 6.29)
    g.fillStyle = '#070c14'
    g.fill()
    g.strokeStyle = '#334150'
    g.stroke()
  }
  g.clearRect(0, 0, 192, 96)
  g.save()
  g.translate(96, 48)
  g.scale(4, 4)
  // The fuselage hides the far wing in this near-broadside shot.
  // Moonlit fin, swept red rear fuselage and warm circular tail pattern.
  face([pt(-17, 0.9, 0), pt(-19.15, 7.58, 0), pt(-17.55, 7.58, 0), pt(-11.35, 1.0, 0)], '#722129')
  face([pt(-19.15, 7.58, 0), pt(-17.55, 7.58, 0), pt(-11.35, 1, 0), pt(-17.63, 7.31, 0)], '#b26654')
  const rings = vertices.map((r) => r.map(p))
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < 13; i++) {
      const a = rings[j],
        b = rings[j + 1],
        u = Math.max(0, Math.cos((i * Math.PI) / 10 + bank - 0.31))
      const l = Math.round(6 + u * 16 + Math.pow(u, 12) * 38)
      face([a[i], b[i], b[i + 1], a[i + 1]], 'rgb(' + l + ',' + (l + 6) + ',' + (l + 16) + ')')
    }
  const [rx, ry] = pt(-17, 1, 1)
  g.beginPath()
  g.moveTo(rx, ry)
  g.quadraticCurveTo(...pt(-11, 3, 1), ...pt(-4, -1.88, 1))
  g.quadraticCurveTo(...pt(-13, -2.3, 1), ...pt(-17, 0.6, 1))
  g.fillStyle = '#481522'
  g.fill()
  g.fillStyle = '#c47137'
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      const c = pt(-17.75 + i * 1.09 + row * 0.67, 1.9 + row * 1.32 + i * 0.43, 0)
      g.beginPath()
      g.ellipse(...c, 0.45 - row * 0.04, 0.28, -0.34, 0, 6.29)
      g.fill()
    }
  }
  g.save()
  g.translate(...pt(1.55, 0.3, 2))
  g.rotate(-0.035)
  g.font = 'italic bold 2.65px Arial'
  g.fillStyle = '#812b35'
  g.fillText('SpiceJet', 0, 0.48, 10.68)
  g.restore()
  for (let i = 0; i < 25; i++) {
    if (i === 6 || i === 17) continue
    let [x, y] = pt(-10 + i * 0.93, 0.38, 1.94)
    g.fillStyle = i % 5 ? '#c2b397' : '#263044'
    g.fillRect(x, y, 0.47, 0.53)
  }
  face(
    [pt(13.8, 0.89, 1.25), pt(15.35, 0.79, 1), pt(16, 0.21, 0.5), pt(13.71, 0.22, 1.53)],
    '#060d17',
  )
  wing(1)
  // The far-side green lamp is blocked by the fuselage. A brief beacon
  // illuminates the upper skin, with an offset strobe on the tail.
  const pulse = Math.exp(-Math.pow((((t + 0.64) % 1.28) - 0.64) / 0.066, 2))
  const strobe = Math.exp(-Math.pow((((t + 0.19) % 1.28) - 0.64) / 0.042, 2))
  light(g, pt(16, -1.1, 0), 0.31, '#b4bece')
  light(g, pt(-6, 1.18, 17.6), 0.46, '#e14740')
  light(g, pt(-18, 1.1, 0), 0.35, '#cec0ad')
  if (pulse > 0.01) {
    g.globalAlpha = pulse
    light(g, pt(-1, 2, 0), 0.88, '#ff3123')
    light(g, pt(0.4, -1.94, 0.42), 0.52, '#db251a')
  }
  if (strobe > 0.01) {
    g.globalAlpha = strobe * 0.79
    light(g, pt(-18.2, 1, 0), 0.71, '#f6faff')
  }
  g.restore()
  const portrait = width / height < 0.87
  const y = height * (portrait ? 0.492 - 0.061 * f : 0.126 + 0.036 * f)
  // Match atmospheric contrast, softened optics and intermittent haze.
  view.save()
  view.globalAlpha = Math.min(0.96, 0.95 / range) - 0.085 * (1 + Math.cos(16 * f + 0.3))
  const x = width * f
  view.imageSmoothingQuality = 'high'
  // Integrate the shutter interval at subpixel resolution.
  const alpha = view.globalAlpha
  view.globalAlpha = alpha * 0.22
  view.drawImage(pass, x - 24 * px - 0.58, y - 12 * px, 48 * px, 24 * px)
  view.globalAlpha = alpha * 0.88
  view.drawImage(pass, x - 24 * px, y - 12 * px, 48 * px, 24 * px)
  view.restore()
}
