import React, { useState } from 'react'
import { Product } from './Tea.jsx'
import mark from './wordmark.svg'
import scene from './assets/wide.webp'
const skills = [
  [
    'Brand identity',
    'From a name and wordmark to packaging, signs and guidelines your team can use.',
  ],
  [
    'Web design & development',
    'From a first sketch to an accessible site or online shop, with search, analytics and a handover for your team.',
  ],
  [
    '3D & product imagery',
    'A detailed digital model of your product, ready for close-ups, new colourways and launch campaigns.',
  ],
  [
    'Film & motion',
    'From storyboards and direction to a finished brand film and shorter edits for social.',
  ],
]
export function Services({ Orbit }) {
  const [item, set] = useState(0)
  return (
    <div className="skillsWrap">
      <div className="skillArt" key={item} data-skill={item} aria-hidden="true">
        {
          [
            <img className="identityArt" src={mark} alt="" />,
            <div className="miniBrowser">
              <div>●　●　●</div>
              <img src={scene} alt="" />
              <img className="tinyMark" src={mark} alt="" />
            </div>,
            <Orbit />,
            <Product small />,
          ][Math.max(item, 0)]
        }
      </div>
      <div className="skillList">
        <span className="micro">Services</span>
        <h2>What we do.</h2>
        {skills.map(([title, copy], i) => (
          <div className="skill" key={title}>
            <h3>
              <button
                aria-expanded={item === i}
                aria-controls={'skill' + i}
                onClick={() => set(item === i ? -1 : i)}
              >
                {title}
                <span>{item === i ? '−' : '+'}</span>
              </button>
            </h3>
            <div className="answer" id={'skill' + i} aria-hidden={item !== i}>
              <div>
                <p>{copy}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
export function entrance() {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const nodes = document.querySelectorAll('.appear')
  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('shown')
          watch.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0 },
  )
  for (const n of nodes) watch.observe(n)
  const end = document.querySelector('.endMark svg'),
    copy = document.querySelector('.intro'),
    picture = document.querySelector('.studioPic img')
  let ticket = 0
  function move() {
    ticket = 0
    if (media.matches) {
      copy.style.opacity = ''
      end.style.transform = ''
      picture.style.transform = ''
      return
    }
    const h = innerHeight
    const p = Math.min(1, (scrollY / h) * 1.9)
    copy.style.opacity = 1 - p
    copy.style.translate = '0 ' + p * -30 + 'px'
    const pos = picture.parentElement.getBoundingClientRect().top / h
    if (pos < 1.1 && pos > -1)
      picture.style.transform = 'scale(1.13) translateY(' + (pos - 0.25) * -6 + '%)'
    const enter = Math.min(
      1,
      Math.max(0, (h - end.parentElement.getBoundingClientRect().top) / (end.clientHeight || 1)),
    )
    end.style.transform = 'translateY(' + (1 - enter) * 27 + '%)'
  }
  function scroll() {
    if (!ticket) ticket = requestAnimationFrame(move)
  }
  addEventListener('scroll', scroll, { passive: true })
  addEventListener('resize', scroll)
  media.addEventListener('change', scroll)
  move()
}
