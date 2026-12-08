'use client'

import { motion, useReducedMotion } from 'motion/react'
import { LazyHeroScene } from '@/components/three/lazy'
import { CtaLink, SplitHeading } from '@/components/site/motion'
import { ScrollIndicator } from '@/components/site/scroll-indicator'
import { VegBadge } from '@/components/site/veg-badge'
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[8%] -z-30 hidden size-[36rem] -translate-y-1/2 rounded-full bg-caramel/12 blur-[120px] lg:block"
      />

      {/* Single responsive 3D canvas */}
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
          <motion.div {...fade(0.03)} className="flex flex-wrap items-center gap-3">
            <VegBadge label="100% Eggless • Pure Veg" />
          </motion.div>

          <motion.p
            {...fade(0.08)}
            className="flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-caramel uppercase sm:text-xs"
          >
            <span aria-hidden="true" className="h-px w-8 bg-caramel" />
            Artisanal 3D Dessert Experience
          </motion.p>

          <SplitHeading
            as="h1"
            text="A Little Bite. A Lot of Happiness."
            italicWords={['Happiness']}
            animateOnMount
            delay={0.12}
            className="text-4xl leading-[0.98] text-cream sm:text-5xl md:text-6xl xl:text-7xl 2xl:text-8xl"
          />

          <motion.p
            {...fade(0.25)}
            className="max-w-md text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg"
          >
            SWEET BITE crafts 100% eggless, pure vegetarian cookies and signature brownies with cultured brown butter,
            Belgian dark chocolate, and an obsession with texture.
          </motion.p>

          <motion.div {...fade(0.35)} className="flex flex-wrap items-center gap-3 pt-1">
            <CtaLink href="/cookies">Explore Cookies</CtaLink>
            <CtaLink href="/brownies" variant="outline">
              Discover Brownies
            </CtaLink>
          </motion.div>

          <motion.div
            {...fade(0.45)}
            className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-cream/10 pt-4 text-[11px] tracking-[0.14em] text-cream/60 uppercase sm:text-xs"
          >
            <span>100% Pure Veg</span>
            <span aria-hidden="true" className="size-1 rounded-full bg-caramel/70" />
            <span>Zero Eggs</span>
            <span aria-hidden="true" className="size-1 rounded-full bg-caramel/70" />
            <span>Small-Batch Baked</span>
            <span aria-hidden="true" className="hidden size-1 rounded-full bg-caramel/70 sm:inline-block" />
            <span className="hidden text-caramel/85 sm:inline">Click 3D cookie to break</span>
          </motion.div>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  )
}
