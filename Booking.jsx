import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Magnet from './Magnet.jsx'

// Add a WhatsApp number with country code here when the studio is ready.
const whatsappNumber = ''
const message = 'Hi XURUJ, I’d like to book a call about a project. When are you available?'
export function Booking() {
  const dialog = useRef()
  const draft = useRef()
  const [notice, setNotice] = useState('')
  function open() {
    if (whatsappNumber) {
      location.assign('https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message))
      return
    }
    setNotice('')
    dialog.current.showModal()
  }
  useEffect(() => {
    const button = document.getElementById('dockCall')
    button.onclick = open
    return () => {
      button.onclick = null
    }
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft.current.value)
      setNotice('Copied to clipboard.')
    } catch {
      draft.current.select()
      setNotice('Select Copy to save this message.')
    }
  }
  return (
    <>
      <Magnet
        magnetStrength={14}
        maxOffset={5}
        padding={28}
        scale={1.025}
        spring={{ stiffness: 210, damping: 22 }}
      >
        <button type="button" className="book" onClick={open}>
          <span>Book a call</span>
          <span className="flightArrow" aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <path d="M4 16 16 4M5 4h11v11" />
            </svg>
          </span>
        </button>
      </Magnet>
      {createPortal(
        <dialog
          className="planner"
          ref={dialog}
          aria-labelledby="plannerTitle"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close()
          }}
        >
          <div className="message">
            <button
              className="close"
              type="button"
              aria-label="Close preview"
              onClick={() => dialog.current.close()}
            >
              ×
            </button>
            <h2 id="plannerTitle">Book a call</h2>
            <p>WhatsApp preview · The studio number isn’t connected yet.</p>
            <textarea
              ref={draft}
              aria-label="Call request"
              rows="4"
              defaultValue={message}
              onChange={() => setNotice('')}
            />
            <button type="button" className="pill" onClick={copy}>
              Copy message
            </button>
            <p role="status">{notice}</p>
          </div>
        </dialog>,
        document.getElementById('callDialog'),
      )}
    </>
  )
}
