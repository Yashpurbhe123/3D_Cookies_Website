'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'

const RADIUS = 18
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ScrollTop() {
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const scrollTop = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setVisible(scrollTop > 420)
      setProgress(max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className={cn(
        'group fixed right-3.5 bottom-3.5 z-[60] flex size-10 items-center justify-center rounded-full border border-cream/15 bg-cocoa/80 text-cream shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:border-caramel hover:text-caramel sm:right-5 sm:bottom-5 sm:size-12',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-cream/10"
        />
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="var(--caramel)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <ArrowUp className="relative z-10 size-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  )
}
