'use client'

import { motion, useReducedMotion } from 'motion/react'
import { LazyHeroScene } from '@/components/three/lazy'
import { CtaLink, SplitHeading } from '@/components/site/motion'
import { ScrollIndicator } from '@/components/site/scroll-indicator'
import { VegBadge } from '@/components/site/veg-badge'
import { useMediaQuery } from '@/lib/use-media'

const ease = [0.22, 1, 0.36, 1] as const

const highlights = [
  { metric: '100%', label: 'Eggless & Pure Veg' },
  { metric: '70%', label: 'Belgian Couverture' },
  { metric: '24hr', label: 'Slow-Rested Dough' },
]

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
      {/* Layered velvet cocoa atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-[radial-gradient(ellipse_at_72%_45%,var(--espresso)_0%,var(--chocolate)_40%,var(--cocoa)_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[8%] -z-30 hidden size-[38rem] -translate-y-1/2 rounded-full bg-caramel/15 blur-[130px] lg:block"
      />
      {/* Subtle rotating atelier orbital rings behind 3D showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[13%] -z-25 hidden size-[30rem] -translate-y-1/2 items-center justify-center lg:flex"
      >
        <div className="animate-orbit-slow size-full rounded-full border border-dashed border-caramel/14" />
        <div className="absolute size-[78%] rounded-full border border-cream/6" />
      </div>

      {/* Single responsive 3D canvas */}
      <div className="relative h-[40svh] min-h-[260px] w-full sm:h-[44svh] lg:absolute lg:inset-0 lg:-z-20 lg:h-full">
        <LazyHeroScene kind="cookie" centered={!isDesktop} className="h-full w-full" />
      </div>

      {/* Subtle directional scrim ensuring crisp editorial typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-gradient-to-r from-cocoa/95 via-cocoa/65 to-transparent lg:block"
      />

      <div className="pointer-events-none mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="pointer-events-auto flex max-w-xl flex-col gap-5 sm:gap-6 lg:max-w-[36.5rem]">
          <motion.div {...fade(0.03)} className="flex flex-wrap items-center gap-2.5">
            <VegBadge label="100% Eggless • Pure Veg" />
            <span className="rounded-full border border-cream/10 bg-chocolate/60 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-cream/70 uppercase backdrop-blur-md">
              Small-Batch Studio
            </span>
          </motion.div>

          <motion.p
            {...fade(0.08)}
            className="flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-caramel uppercase sm:text-xs"
          >
            <span aria-hidden="true" className="h-px w-8 bg-caramel" />
            Artisanal 3D Patisserie
          </motion.p>

          <SplitHeading
            as="h1"
            text="A Little Bite. A Lot of Happiness."
            italicWords={['Happiness']}
            animateOnMount
            delay={0.12}
            className="text-4xl leading-[0.96] tracking-tight text-cream sm:text-5xl md:text-6xl xl:text-[4.5rem] 2xl:text-[5.25rem]"
          />

          <motion.p
            {...fade(0.24)}
            className="max-w-md text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg"
          >
            The Kukki Atlas crafts 100% eggless, pure vegetarian cookies and signature brownies with cultured brown butter,
            Belgian dark chocolate, and an obsession with texture.
          </motion.p>

          <motion.div {...fade(0.32)} className="flex flex-wrap items-center gap-3 pt-1">
            <CtaLink href="/cookies">Explore Cookies</CtaLink>
            <CtaLink href="/brownies" variant="outline">
              Discover Brownies
            </CtaLink>
          </motion.div>

          {/* Architectural micro-metrics strip */}
          <motion.dl
            {...fade(0.42)}
            className="mt-2 grid grid-cols-3 gap-4 border-t border-cream/10 pt-5 sm:max-w-md sm:gap-6"
          >
            {highlights.map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5">
                <dt className="font-serif text-xl text-gold-gradient sm:text-2xl">{item.metric}</dt>
                <dd className="text-[10px] tracking-[0.12em] text-cream/55 uppercase sm:text-[11px]">
                  {item.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>

      {/* Desktop interactive 3D cue pill */}
      <motion.div
        {...fade(0.5)}
        className="pointer-events-none absolute right-8 bottom-8 hidden items-center gap-2.5 rounded-full border border-cream/12 bg-cocoa/70 px-4 py-2 text-[11px] tracking-wide text-cream/75 backdrop-blur-xl lg:flex"
      >
        <span className="size-2 animate-pulse rounded-full bg-caramel shadow-[0_0_10px_var(--caramel)]" />
        <span>Move cursor to orbit &middot; Click 3D cookie to break</span>
      </motion.div>

      <ScrollIndicator />
    </section>
  )
}
