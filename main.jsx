import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Booking } from './Booking.jsx'
import wordmark from './wordmark.svg'
import dawn from './assets/dawn.webp'
import SunCalc from 'suncalc'
import sunset from './assets/wide.webp'
import night from './assets/night.webp'
import { TorusKnotGeometry, PerspectiveCamera, Vector3, Matrix4 } from 'three'
import { renderScene } from './scene.js'
import { Euler } from 'three'
import { Services, entrance } from './Flow.jsx'
import { Feature } from './Tea.jsx'

const $ = (id) => document.getElementById(id)

createRoot($('booking')).render(<Booking />)

const shots = [dawn, sunset, night],
  labels = ['Sunrise', 'Sunset', 'Night']
function localMode(date = new Date()) {
  const localDate = new Date(date.getTime() + 19800000).toISOString().slice(0, 10)
  const { sunrise, sunset, dusk } = SunCalc.getTimes(
    new Date(localDate + 'T12:00:00+05:30'),
    26.18,
    91.73,
  )
  if (date < sunrise || date >= dusk) return 2
  return date >= sunset - 55 * 60000 ? 1 : 0
}
const icons = [
  'M2 19h20M4 15h16M7 15a5 5 0 0 1 10 0M12 7V1m-3 3 3-3 3 3M3 8l2 2m16-2-2 2',
  'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  'M2 19h20M4 15h16M7 15a5 5 0 0 1 10 0M12 1v6M9 4l3 3 3-3M3 8l2 2m16-2-2 2',
  'M21 14A9.5 9.5 0 0 1 10 3 9.5 9.5 0 1 0 21 14Z',
  'M9 5v14M15 5v14',
  'M7 4l12 8-12 8Z',
]
const Icon = ({ i }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d={icons[i]}
      fill="none"
      stroke="currentColor"
      strokeWidth={i === 4 ? 3 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
function Hero() {
  const [choice, select] = useState(-1),
    [local, setLocal] = useState(localMode)
  useEffect(() => {
    const timer = setInterval(() => setLocal(localMode()), 30000)
    return () => clearInterval(timer)
  }, [])
  const mode = choice === -1 ? local : choice
  const [paused, pause] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  const root = useRef(),
    engine = useRef()
  useEffect(() => {
    engine.current = renderScene(root.current, shots)
    return () => engine.current.dispose()
  }, [])
  useEffect(() => engine.current.set(mode, paused), [mode, paused])
  return (
    <>
      <div
        ref={root}
        role="img"
        aria-label={labels[mode] + ' over Kumar Bhaskar Varma Setu on the Brahmaputra, Guwahati'}
        className="scene"
        style={{ backgroundImage: 'url(' + shots[mode] + ')' }}
      />
      <div className="shade" />
      <div className="controls" data-mode={mode}>
        <div className="switch" role="group" aria-label="Time of day">
          <button
            className="auto"
            title={'Guwahati time · ' + labels[local]}
            aria-label="Auto"
            aria-pressed={choice === -1}
            onClick={() => select(-1)}
          >
            Auto
          </button>
          {labels.map((label, i) => (
            <button
              key={i}
              title={label}
              aria-label={label}
              aria-pressed={choice === i}
              data-current={mode === i}
              onClick={() => select(i)}
            >
              <Icon i={[0, 2, 3][i]} />
              <span className="tip">{label}</span>
            </button>
          ))}
        </div>
        <button
          className="pause"
          onClick={() => pause(!paused)}
          aria-label={paused ? 'Play scenery' : 'Pause scenery'}
          title={paused ? 'Play scenery' : 'Pause scenery'}
        >
          <Icon i={paused ? 5 : 4} />
        </button>
      </div>
    </>
  )
}

// Project the torus sections into SVG so the study works without a GPU.
function Orbit() {
  const [angle, turn] = useState(0.5)
  const lines = React.useMemo(() => {
    const mesh = new TorusKnotGeometry(1, 0.31, 120, 32, 2, 3)
    const camera = new PerspectiveCamera(44, 1, 0.1, 20)
    camera.position.z = 5.5
    camera.updateMatrixWorld()
    const rotation = new Matrix4().makeRotationFromEuler(new Euler(0.48, angle, 0.2))
    const curves = Array.from({ length: 120 }, (_, i) => {
      let depth = 0,
        path = ''
      for (let j = 0; j < 32; j++) {
        const v = new Vector3()
          .fromBufferAttribute(mesh.attributes.position, i * 33 + j)
          .applyMatrix4(rotation)
        depth += v.z
        v.project(camera)
        path += (j ? 'L' : 'M') + (v.x * 100).toFixed(2) + ' ' + (v.y * 100).toFixed(2)
      }
      return { depth, path: path + 'Z' }
    }).sort((a, b) => a.depth - b.depth)
    mesh.dispose()
    return curves
  }, [angle])
  return (
    <div
      className="study orbit"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        turn((3 * (e.clientX - box.left)) / box.width)
      }}
    >
      <svg viewBox="-100 -100 200 200" aria-label="Wireframe torus knot" role="img">
        {lines.map((l, i) => (
          <path key={i} fill="#101010" stroke="#ffffff" strokeWidth=".78" d={l.path} />
        ))}
      </svg>
    </div>
  )
}

const works = [
  {
    title: 'A day on the Brahmaputra',
    tags: ['Motion', 'Web', 'React'],
    pic: <img src={night} alt="Bridge reflected in the Brahmaputra" />,
    summary: 'An interactive skyline that follows the light in Guwahati.',
    brief:
      'How can someone recognise our home city before reading a word? The view had to hold the river, the bridge and the two shores in one frame.',
    process:
      'We studied aerial views of Kumar Bhaskar Varma Setu and created three AI-assisted panoramas from the same viewpoint. Cloud layers move independently of the cables. A passing ferry and its wake give the river a sense of scale.',
    result:
      'The homepage follows sunrise and dusk in Assam. Visitors can override the time or pause the scene, and reduced-motion settings are respected.',
  },
  {
    title: 'The XURUJ wordmark',
    tags: ['Identity', 'Typography'],
    pic: (
      <div className="study typography">
        <img alt="XURUJ" src={wordmark} />
      </div>
    ),
    summary: 'One wordmark, from a shop sign to a film title.',
    brief:
      'We wanted a name that reads clearly on a shopfront, on a phone and in the opening frame of a film.',
    process:
      'We drew the letters from scratch. The arms of the X curve inward, and the first U holds a rising sun and its reflection. Both details come from the changing light on the Brahmaputra.',
    result:
      'The same lettering works in white over the night sky and in dark ink on a light page. This is a working wordmark for the studio.',
  },
  {
    title: 'Orbit 01',
    tags: ['3D', 'Three.js'],
    pic: <Orbit />,
    summary: 'A single continuous knot drawn in 120 fine contours.',
    brief: 'We wanted an object visitors could turn without loading a video or a large model.',
    process:
      'Three.js generates a torus knot. We project its cross-sections through a perspective camera, then draw them from back to front as vector paths.',
    result:
      'Move across the shape to rotate it. The fine contours stay crisp even when you zoom in.',
  },
]
function Study({ item, close }) {
  const modal = useRef()
  useEffect(() => {
    const dialog = modal.current
    dialog.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      ref={modal}
      aria-labelledby="studytitle"
      onClose={close}
      onClick={(e) => {
        if (e.target === modal.current) modal.current.close()
      }}
    >
      <div className="inside">
        <button className="close" aria-label="Close study" onClick={() => modal.current.close()}>
          ×
        </button>
        <p className="crumb">Studio work &nbsp; / &nbsp; {item.tags[0]}</p>
        <h2 id="studytitle">{item.title}</h2>
        {item.pic}
        <div>
          <h3>Overview</h3>
          <p>{item.summary}</p>
        </div>

        {['Brief', 'Process', 'Result'].map((k) => (
          <div key={k}>
            <h3>{{ Brief: 'Challenge', Process: 'Approach', Result: 'Outcome' }[k]}</h3>
            <p>{item[k.toLowerCase()]}</p>
          </div>
        ))}
        {item.tags.includes('Motion') && (
          <div className="stills">
            <h3>Lighting studies</h3>
            <img src={dawn} alt="Sunrise" />
            <img src={sunset} alt="Sunset" />
          </div>
        )}
        <div>
          <h3>Disciplines</h3>
          <div className="tags">
            {item.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  )
}

function Gallery() {
  const [active, open] = useState(null)
  return (
    <>
      <div className="otherProjects">
        {works.map((item) => (
          <div key={item.title} className="folio">
            <div className="window">{item.pic}</div>
            <button onClick={() => open(item)} aria-label={'View study: ' + item.title}>
              <span>
                {item.title}
                <small>{item.tags.slice(0, 2).join('　/　')}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        ))}
      </div>
      {active && <Study item={active} close={() => open(null)} />}
    </>
  )
}
createRoot($('gallery')).render(<Gallery />)
createRoot($('landscape')).render(<Hero />)

createRoot($('featured')).render(<Feature />)
$('morning').src = dawn
entrance()
createRoot($('servicesGrid')).render(<Services Orbit={Orbit} />)
const toggle = $('toggle'),
  links = $('links')
function menu(state) {
  toggle.setAttribute('aria-expanded', String(state))
  links.classList.toggle('open', state)
}
toggle.onclick = () => menu(!links.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target)) menu(false)
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false)
})
const dock = $('dock')
const sections = [...document.querySelectorAll('main section')]
function highlight() {
  dock.hidden =
    scrollY < document.querySelector('.hero').offsetHeight * 0.85 ||
    $('contact').getBoundingClientRect().top < innerHeight * 0.84
  const visible = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4).at(-1)
  for (const a of dock.children)
    a.classList.toggle('active', a.hash === '#' + (visible?.id || 'top'))
}
window.addEventListener('scroll', highlight, { passive: true })
window.addEventListener('resize', highlight)
highlight()
let introTimer
const screen = $('introScreen')
function reveal() {
  clearTimeout(introTimer)
  introTimer = setTimeout(
    () => {
      clearTimeout(window.introFallback)
      screen.classList.add('opening')
      document.body.classList.add('entered')
      introTimer = setTimeout(() => {
        screen.hidden = true
      }, 740)
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1050,
  )
}
window.addEventListener(
  'scene-ready',
  () => {
    try {
      sessionStorage.setItem('xuruj-concept-v1', '1')
    } catch {}
    if (!screen.hidden) document.fonts.ready.then(reveal)
    else document.body.classList.add('entered')
  },
  { once: true },
)
$('replay').onclick = () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
  document.body.classList.remove('entered')
  screen.classList.remove('opening')
  screen.hidden = false
  reveal()
}

function updateClock() {
  const d = new Date(Date.now() + 19800000),
    h = d.getUTCHours(),
    m = d.getUTCMinutes()
  const hand = (v, len) =>
    'M12 12l' + len * Math.sin(v * 2 * Math.PI) + ' ' + -len * Math.cos(v * 2 * Math.PI)
  $('hands').setAttribute('d', hand((h + m / 60) / 12, 4.6) + hand(m / 60, 7))
  $('clock').textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')
}
updateClock()
setInterval(updateClock, 5000)

$('lastCall').onclick = () => $('dockCall').click()
