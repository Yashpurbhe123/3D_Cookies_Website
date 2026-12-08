'use client'

import { useEffect, useRef } from 'react'

export function CustomCursor() {
  const cookieRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return

    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    const cookieEl = cookieRef.current
    if (!cookieEl) return

    let x = -120
    let y = -120
    let cx = -120
    let cy = -120
    let tilt = 0
    let scale = 1
    let hover = false
    let pressed = false
    let visible = false
    let frame = 0

    const updateHoverState = (target: EventTarget | null) => {
      const el = target instanceof HTMLElement ? target : null
      hover =
        document.body.dataset.cursor === 'hover' ||
        !!el?.closest('a, button, [role="button"], [role="tab"], input, textarea, select, label, canvas, [data-cursor-hover]')
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - x
      x = e.clientX
      y = e.clientY
      if (!visible) {
        cx = x
        cy = y
        visible = true
      }
      tilt = Math.max(-18, Math.min(18, dx * 0.55))
      updateHoverState(e.target)
      schedule()
    }

    const onDown = () => {
      pressed = true
      schedule()
    }

    const onUp = () => {
      pressed = false
      schedule()
    }

    const onLeave = () => {
      visible = false
      cookieEl.style.opacity = '0'
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const loop = () => {
      frame = 0
      if (!visible) return

      const targetScale = pressed ? 0.84 : hover ? 1.24 : 1
      const dx = x - cx
      const dy = y - cy
      const ds = targetScale - scale

      cx += dx * 0.45
      cy += dy * 0.45
      tilt *= 0.85
      scale += ds * 0.25

      cookieEl.style.opacity = '1'
      cookieEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1 || Math.abs(tilt) > 0.1 || Math.abs(ds) > 0.004) {
        frame = requestAnimationFrame(loop)
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] hidden [@media(pointer:fine)]:block">
      <div ref={cookieRef} className="fixed top-0 left-0 opacity-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)]">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="cookie-cursor-grad" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#e5ad6e" />
              <stop offset="68%" stopColor="#c68649" />
              <stop offset="100%" stopColor="#85491e" />
            </radialGradient>
            <mask id="cookie-cursor-bite">
              <rect width="32" height="32" fill="white" />
              <circle cx="25.5" cy="6.5" r="4.8" fill="black" />
              <circle cx="21.2" cy="4.2" r="2.7" fill="black" />
              <circle cx="27.4" cy="10.8" r="2.6" fill="black" />
            </mask>
          </defs>
          <g mask="url(#cookie-cursor-bite)">
            <circle cx="16" cy="16" r="13.5" fill="url(#cookie-cursor-grad)" stroke="#623212" strokeWidth="1.2" />
            <circle cx="16" cy="16" r="11.6" stroke="#f6d4a4" strokeOpacity="0.28" strokeWidth="0.9" />
            <circle cx="11.5" cy="10.5" r="2.1" fill="#2a120a" />
            <circle cx="17.8" cy="13.2" r="1.7" fill="#3a190d" />
            <ellipse cx="10.8" cy="19.5" rx="2.3" ry="1.8" transform="rotate(-18 10.8 19.5)" fill="#250f08" />
            <circle cx="19.8" cy="21.4" r="2.2" fill="#2a120a" />
            <circle cx="14.5" cy="15.6" r="1.2" fill="#3d1b0f" />
            <circle cx="22.8" cy="16.2" r="1.4" fill="#240e07" />
            <circle cx="15" cy="8.5" r="0.7" fill="#fff2df" fillOpacity="0.7" />
            <circle cx="15.4" cy="23.2" r="0.65" fill="#fff2df" fillOpacity="0.65" />
          </g>
        </svg>
      </div>
    </div>
  )
}
