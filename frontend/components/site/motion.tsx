'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const ease = [0.16, 1, 0.3, 1] as const

export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.42, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/** Headline that reveals word by word, sliding up smoothly from a mask. */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  className,
  delay = 0,
  animateOnMount = false,
  italicWords = [],
}: {
  text: string
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  delay?: number
  animateOnMount?: boolean
  italicWords?: string[]
}) {
  const reduced = useReducedMotion()
  const words = text.split(' ')
  const trigger = animateOnMount
    ? { animate: { y: 0, opacity: 1 } }
    : { whileInView: { y: 0, opacity: 1 }, viewport: { once: true, margin: '-20px' } }

  return (
    <Tag className={cn('font-serif tracking-tight text-balance', className)} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className={cn(
              'inline-block',
              italicWords.includes(word.replace(/[.,]/g, '')) && 'text-gold-gradient pr-[0.06em] italic',
            )}
            initial={reduced ? false : { y: '104%', opacity: 0 }}
            {...trigger}
            transition={{ duration: 0.42, delay: delay + i * 0.025, ease }}
          >
            {word}
            {i < words.length - 1 && '\u00A0'}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 text-xs font-medium tracking-[0.25em] text-caramel uppercase', className)}>
      <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-caramel to-caramel/20" />
      {children}
    </p>
  )
}

export function CtaLink({
  href,
  children,
  variant = 'solid',
  className,
}: {
  href: string
  children: ReactNode
  variant?: 'solid' | 'outline'
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group relative inline-flex h-13 items-center gap-3 overflow-hidden rounded-full pr-2 pl-6 text-sm font-semibold transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]',
        variant === 'solid'
          ? 'bg-caramel text-cocoa shadow-[0_10px_30px_rgba(209,148,87,0.3)] hover:scale-[1.02] hover:bg-cream hover:shadow-[0_16px_40px_rgba(255,243,226,0.25)]'
          : 'border border-cream/25 bg-cocoa/40 text-cream backdrop-blur-md hover:scale-[1.02] hover:border-caramel hover:bg-caramel/15 hover:text-caramel',
        className,
      )}
    >
      <span className="relative z-10">{children}</span>
      <span
        aria-hidden="true"
        className={cn(
          'relative flex size-9 items-center justify-center overflow-hidden rounded-full transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105',
          variant === 'solid' ? 'bg-cocoa text-caramel' : 'bg-cream/10 text-cream group-hover:text-caramel',
        )}
      >
        <ArrowUpRight className="size-4 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-5 group-hover:-translate-y-5" />
        <ArrowUpRight className="absolute -bottom-5 -left-5 size-4 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-5 group-hover:-translate-y-5" />
      </span>
    </Link>
  )
}
