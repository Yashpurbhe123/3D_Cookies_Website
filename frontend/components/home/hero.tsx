'use client'

import { motion, useReducedMotion } from 'motion/react'
import { LazyHeroScene } from '@/components/three/lazy'
import { CtaLink, SplitHeading } from '@/components/site/motion'
import { ScrollIndicator } from '@/components/site/scroll-indicator'
import { useMediaQuery } from '@/lib/use-media'

const ease = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)', true)
  const fade = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease },
        }

  return (
    <section
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-24 pb-16 sm:pt-28 md:pt-32 lg:justify-center lg:pt-28 lg:pb-16"
      aria-labelledby="hero-title"
    >
      {/* Studio warm radial atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-[radial-gradient(ellipse_at_72%_45%,var(--espresso)_0%,var(--chocolate)_38%,var(--cocoa)_78%)]"
      />

      {/* Single responsive 3D canvas: top stage on mobile/tablet, full-bleed right-offset layer on lg+ */}
      <div className="relative h-[40svh] min-h-[260px] w-full sm:h-[44svh] lg:absolute lg:inset-0 lg:-z-20 lg:h-full">
        <LazyHeroScene kind="cookie" centered={!isDesktop} className="h-full w-full" />
      </div>

      {/* Subtle directional scrim ensuring crisp editorial typography contrast on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-gradient-to-r from-cocoa/95 via-cocoa/60 to-transparent lg:block"
      />

      <div className="pointer-events-none mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="pointer-events-auto flex max-w-xl flex-col gap-5 sm:gap-6 lg:max-w-[36rem]">
          <motion.p
            {...fade(0.05)}
            className="flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-caramel uppercase sm:text-xs"
          >
            <span aria-hidden="true" className="h-px w-8 bg-caramel" />
            Premium Dessert Experience
          </motion.p>

          <SplitHeading
            as="h1"
            text="A Little Bite. A Lot of Happiness."
            italicWords={['Happiness']}
            animateOnMount
            delay={0.1}
            className="text-4xl leading-[0.98] text-cream sm:text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl"
          />

          <motion.p
            {...fade(0.25)}
            className="max-w-md text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg"
          >
            SWEET BITE bakes small-batch cookies and signature brownies with browned butter, Belgian dark chocolate, and
            an obsession with texture.
          </motion.p>

          <motion.div {...fade(0.35)} className="flex flex-wrap items-center gap-3 pt-1">
            <CtaLink href="/cookies">Explore Cookies</CtaLink>
            <CtaLink href="/brownies" variant="outline">
              Discover Brownies
            </CtaLink>
          </motion.div>

          <motion.div
            {...fade(0.45)}
            className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream/10 pt-4 text-[11px] tracking-[0.14em] text-cream/55 uppercase sm:text-xs"
          >
            <span>Small-batch baked</span>
            <span aria-hidden="true" className="size-1 rounded-full bg-caramel/60" />
            <span>Real brown butter</span>
            <span aria-hidden="true" className="hidden size-1 rounded-full bg-caramel/60 sm:inline-block" />
            <span className="hidden sm:inline">Interactive 3D &middot; Click cookie to break</span>
          </motion.div>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  )
}
