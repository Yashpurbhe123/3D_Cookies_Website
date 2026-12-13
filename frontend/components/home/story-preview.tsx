'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { CtaLink, Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { VegBadge } from '@/components/site/veg-badge'

export function StoryPreview() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-10%', '10%'])
  const y2 = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['12%', '-12%'])

  return (
    <section ref={ref} className="overflow-hidden bg-cocoa py-20 sm:py-28 lg:py-36" aria-labelledby="story-title">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-10 md:px-8">
        <div className="relative pb-10 sm:pb-12 md:col-span-6 md:pb-0">
          <div className="luxury-panel relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-cream/12">
            <motion.div style={{ y }} className="absolute -inset-[12%]">
              <Image
                src="/images/baker-hands.png"
                alt="A baker's hands shaping eggless cookie dough on a floured counter"
                fill
                sizes="(min-width: 768px) 45vw, 92vw"
                className="object-cover"
              />
            </motion.div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/70 via-transparent to-transparent" />
            <span className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-cream/15 bg-cocoa/75 px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-cream/85 uppercase backdrop-blur-md">
              Hand-Scooped Daily
            </span>
          </div>
          <motion.div
            style={{ y: y2 }}
            className="luxury-panel absolute right-2 -bottom-2 w-2/5 overflow-hidden rounded-2xl border-4 border-cocoa shadow-2xl sm:-right-4 sm:-bottom-6 md:-right-8 md:-bottom-8"
          >
            <div className="relative aspect-square">
              <Image
                src="/images/chocolate-pour.png"
                alt="Melted chocolate pouring in a glossy ribbon"
                fill
                sizes="(min-width: 768px) 20vw, 38vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
        <div className="flex flex-col gap-6 md:col-span-5 md:col-start-8">
          <VegBadge label="100% Eggless • Pure Veg Heritage" />
          <Eyebrow>Our story</Eyebrow>
          <SplitHeading
            text="Not Just Desserts. Little Moments of Joy."
            italicWords={['Joy']}
            className="text-3xl leading-tight text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
          <Reveal className="flex flex-col gap-5">
            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              The Kukki Atlas is built on a simple belief: a great 100% eggless cookie or brownie can turn an ordinary
              afternoon into something unforgettable. We bake pure vegetarian recipes with patience and never rush the
              details.
            </p>
            <CtaLink href="/about" className="self-start">About Us</CtaLink>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
