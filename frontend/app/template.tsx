'use client'

import { motion, useReducedMotion } from 'motion/react'

const ease = [0.16, 1, 0.3, 1] as const

export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <>
      {!reduced && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-gradient-to-r from-caramel via-cream to-caramel shadow-[0_0_12px_var(--caramel)]"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{
            scaleX: { duration: 0.2, ease },
            opacity: { duration: 0.14, delay: 0.1, ease: 'easeOut' },
          }}
        />
      )}
      <motion.div
        initial={reduced ? false : { opacity: 0.96, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease }}
      >
        {children}
      </motion.div>
    </>
  )
}
