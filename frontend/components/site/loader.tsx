'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const letters = 'SWEET BITE'.split('')

export function Loader() {
  const [visible, setVisible] = useState(true)
  const reduced = useReducedMotion()

  useEffect(() => {
    const seen = typeof window !== 'undefined' && window.sessionStorage.getItem('sb-intro-seen')
    const delay = reduced ? 120 : seen ? 180 : 900
    const id = window.setTimeout(() => {
      setVisible(false)
      try {
        window.sessionStorage.setItem('sb-intro-seen', '1')
      } catch {}
    }, delay)
    return () => window.clearTimeout(id)
  }, [reduced])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-label="Loading SWEET BITE"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-cocoa"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        >
          <p className="flex font-serif text-4xl tracking-tight text-cream sm:text-5xl md:text-7xl" aria-hidden="true">
            {letters.map((letter, i) => (
              <motion.span
                key={i}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.04 + i * 0.035, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className={letter === ' ' ? 'w-3 sm:w-4' : ''}
              >
                {letter}
              </motion.span>
            ))}
          </p>
          <div className="h-px w-36 overflow-hidden bg-cream/15 sm:w-44">
            <motion.div
              className="h-full bg-caramel"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
              style={{ transformOrigin: 'left' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
