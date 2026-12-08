'use client'

import { motion, useReducedMotion } from 'motion/react'
import { LazyHeroScene } from '@/components/three/lazy'
import { Eyebrow, SplitHeading } from '@/components/site/motion'
import { ScrollIndicator } from '@/components/site/scroll-indicator'
import { VegBadge } from '@/components/site/veg-badge'
import { useMediaQuery } from '@/lib/use-media'

export function CollectionHero({
  kind,
  eyebrow,
  title,
  highlight,
  intro,
}: {
  kind: 'cookie' | 'brownie'
  eyebrow: string
  title: string
  highlight: string[]
  intro: string
}) {
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)', true)
  const bg =
    kind === 'cookie'
      ? 'bg-[radial-gradient(ellipse_at_72%_50%,color-mix(in_oklab,var(--caramel)_32%,var(--espresso))_0%,var(--chocolate)_45%,var(--cocoa)_85%)]'
      : 'bg-[radial-gradient(ellipse_at_72%_50%,var(--espresso)_0%,var(--chocolate)_38%,var(--cocoa)_78%)]'

  return (
    <section
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-24 pb-16 sm:pt-28 lg:justify-center lg:pt-28 lg:pb-16"
      aria-label={`${title} hero`}
    >
      <div aria-hidden="true" className={`absolute inset-0 -z-30 ${bg}`} />

      <div className="relative h-[40svh] min-h-[260px] w-full sm:h-[44svh] lg:absolute lg:inset-0 lg:-z-20 lg:h-full">
        <LazyHeroScene kind={kind} centered={!isDesktop} className="h-full w-full" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-gradient-to-r from-cocoa/95 via-cocoa/55 to-transparent lg:block"
      />

      <div className="pointer-events-none mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="pointer-events-auto flex max-w-xl flex-col gap-5 sm:gap-6">
          <VegBadge label="100% Eggless • Pure Veg" />
          <Eyebrow>{eyebrow}</Eyebrow>
          <SplitHeading
            as="h1"
            text={title}
            italicWords={highlight}
            animateOnMount
            delay={0.08}
            className="text-4xl leading-[0.98] text-cream sm:text-5xl md:text-6xl xl:text-7xl"
          />
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.55 }}
            className="max-w-md text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg"
          >
            {intro}
          </motion.p>
          <motion.p
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.32, duration: 0.5 }}
            className="text-xs tracking-[0.14em] text-cream/55 uppercase"
          >
            Move cursor to tilt &middot; Click 3D {kind} to {kind === 'cookie' ? 'break' : 'split'}
          </motion.p>
        </div>
      </div>
      <ScrollIndicator />
    </section>
  )
}
