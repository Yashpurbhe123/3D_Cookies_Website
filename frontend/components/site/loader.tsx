'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const letters = 'The Kukki Atlas'.split('')

export function Loader() {
  const [visible, setVisible] = useState(true)
  const reduced = useReducedMotion()

  useEffect(() => {
    const seen = typeof window !== 'undefined' && window.sessionStorage.getItem('tka-intro-seen')
    const delay = reduced ? 80 : seen ? 100 : 550
    const id = window.setTimeout(() => {
      setVisible(false)
      try {
        window.sessionStorage.setItem('tka-intro-seen', '1')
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
          aria-label="Loading The Kukki Atlas"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 bg-cocoa px-4"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.38, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            initial={reduced ? false : { scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={646}
              height={587}
              priority
              sizes="140px"
              className="h-24 w-auto object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.5)] sm:h-28"
            />
          </motion.div>
          <p className="flex flex-wrap justify-center font-serif text-3xl tracking-tight text-cream sm:text-5xl md:text-6xl" aria-hidden="true">
            {letters.map((letter, i) => (
              <motion.span
                key={i}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.03 + i * 0.025, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={letter === ' ' ? 'w-2.5 sm:w-3.5' : ''}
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
