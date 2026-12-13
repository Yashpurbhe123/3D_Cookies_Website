'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { LazyHowWeMakeScene } from '@/components/three/lazy'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger, useGSAP)

type Stage = {
  at: number
  label: string
  headline: string
  highlight: string[]
  caption: string
  mood: 'studio' | 'oven' | 'finale'
}

const STAGES: Stage[] = [
  {
    at: 0.0,
    label: 'The Ingredients',
    headline: 'Every Great Cookie Begins With Something Special.',
    highlight: ['Something', 'Special.'],
    caption: 'Unbleached flour, cultured butter, dark cocoa, cane & brown sugar, vanilla extract, baking powder, chocolate chips and silky 100% eggless cream.',
    mood: 'studio',
  },
  {
    at: 0.1,
    label: 'Into the Mixing Bowl',
    headline: 'Only The Finest Ingredients Make The Cut.',
    highlight: ['Finest', 'Cut.'],
    caption: 'Dry powders sift down like snow while rich cream, vanilla and golden butter cubes fold seamlessly into our copper-trimmed bowl.',
    mood: 'studio',
  },
  {
    at: 0.2,
    label: 'Mixing the Dough',
    headline: 'Mixed With Love. Perfected With Patience.',
    highlight: ['Love.', 'Patience.'],
    caption: 'Our brass-trimmed stand mixer aerates the base into velvety golden-brown dough before dark chocolate chips shower in.',
    mood: 'studio',
  },
  {
    at: 0.3,
    label: 'Perfect Cookie Balls',
    headline: 'Every Cookie, Perfectly Shaped.',
    highlight: ['Perfectly', 'Shaped.'],
    caption: 'Generous portions are hand-scooped into tall, craggy mounds built to crisp at the edge while staying tender inside.',
    mood: 'studio',
  },
  {
    at: 0.4,
    label: 'The Chocolate Moment',
    headline: 'More Chocolate. More Happiness.',
    highlight: ['Chocolate.', 'Happiness.'],
    caption: 'Hand-chopped couverture chunks press right into each crown beneath a ribbon of warm dark chocolate.',
    mood: 'studio',
  },
  {
    at: 0.5,
    label: 'Ready for the Oven',
    headline: 'Prepared With Care. Ready For The Magic.',
    highlight: ['Care.', 'Magic.'],
    caption: 'Resting on crinkled unbleached parchment over a dark-anodized tray with generous room to bloom.',
    mood: 'studio',
  },
  {
    at: 0.6,
    label: 'Into the Oven',
    headline: 'Where The Magic Happens.',
    highlight: ['Magic'],
    caption: 'Amber stone heat wraps each cookie as sugars caramelise golden-brown and dark chocolate melts into glossy pools.',
    mood: 'oven',
  },
  {
    at: 0.7,
    label: 'Fresh Out of the Oven',
    headline: 'Freshly Baked. Simply Irresistible.',
    highlight: ['Freshly', 'Irresistible.'],
    caption: 'Warm steam rises off rippled golden edges, soft baked centres and shimmering pools of molten chocolate.',
    mood: 'oven',
  },
  {
    at: 0.8,
    label: 'The Perfect Presentation',
    headline: 'Made To Be Shared. Impossible To Resist.',
    highlight: ['Shared.', 'Resist.'],
    caption: 'Gathered still-warm onto a hand-thrown ceramic platter, ready for the table.',
    mood: 'studio',
  },
  {
    at: 0.9,
    label: 'The Hero Cookie',
    headline: 'One Bite. Endless Happiness.',
    highlight: ['One', 'Endless', 'Happiness.'],
    caption: 'Crafted with passion. Baked to perfection. Made for your sweetest moments.',
    mood: 'finale',
  },
]

function renderHighlightedHeadline(headline: string, highlights: string[]) {
  const words = headline.split(' ')
  return words.map((w, idx) => {
    const clean = w.replace(/[.,]/g, '')
    const isGold = highlights.some((h) => h.replace(/[.,]/g, '') === clean)
    return (
      <span key={`${w}-${idx}`} className={cn(isGold && 'text-gold-gradient pr-[0.06em] italic')}>
        {w}
        {idx < words.length - 1 ? ' ' : ''}
      </span>
    )
  })
}

export function HowWeMakeExperience() {
  const sectionRef = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [stageIdx, setStageIdx] = useState(0)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? true : 0.85,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.current = self.progress
          let next = 0
          for (let i = 0; i < STAGES.length; i++) {
            if (self.progress >= STAGES[i].at) next = i
          }
          setStageIdx((prev) => (prev === next ? prev : next))
        },
      })
    },
    { scope: sectionRef },
  )

  const jumpToStage = (index: number) => {
    const el = sectionRef.current
    if (!el) return
    const clamped = Math.max(0, Math.min(STAGES.length - 1, index))
    const sectionTop = el.getBoundingClientRect().top + window.scrollY
    const distance = Math.max(0, el.offsetHeight - window.innerHeight)
    const offset = clamped === STAGES.length - 1 ? 0.985 : STAGES[clamped].at + 0.025
    window.scrollTo({ top: sectionTop + distance * offset, behavior: 'smooth' })
  }

  const stage = STAGES[stageIdx]
  const isFinale = stageIdx === STAGES.length - 1

  return (
    <section
      ref={sectionRef}
      className="relative h-[850svh] bg-cocoa sm:h-[980svh] lg:h-[1100svh]"
      aria-label="How The Kukki Atlas makes 100% eggless cookies — interactive 3D journey"
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* Adaptive atmospheric backdrop aura behind the WebGL stage */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 transition-all duration-700',
            stage.mood === 'oven'
              ? 'bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,134,54,0.22)_0%,rgba(62,34,25,0.45)_45%,var(--cocoa)_78%)]'
              : stage.mood === 'finale'
                ? 'bg-[radial-gradient(circle_at_50%_48%,rgba(209,148,87,0.2)_0%,var(--chocolate)_36%,var(--cocoa)_72%)]'
                : 'bg-[radial-gradient(ellipse_at_center,var(--chocolate)_0%,var(--cocoa)_74%)]',
          )}
        />

        {/* Continuous Scroll-Controlled 3D Scene */}
        <LazyHowWeMakeScene progress={progress} className="absolute inset-0 h-full w-full" />

        {/* Subtle editorial scrims preserving legibility across short & portrait viewports */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 transition-opacity duration-500',
            isFinale
              ? 'h-56 bg-gradient-to-t from-cocoa via-cocoa/75 to-transparent sm:h-64 md:h-72'
              : 'h-52 bg-gradient-to-t from-cocoa via-cocoa/65 to-transparent sm:h-56',
          )}
        />

        {/* Clean Responsive Bottom Editorial Layer & Adaptive Stage Rails */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[94rem] flex-1 flex-col justify-end px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-8 lg:px-8 lg:pb-10">
          {/* Desktop/Tablet Right-Side Slim Stage Rail */}
          <nav
            aria-label="Production stages"
            className="pointer-events-auto absolute top-1/2 right-2 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-cream/12 bg-cocoa/75 px-1.5 py-2.5 backdrop-blur-md sm:right-3 md:flex"
          >
            {STAGES.map((s, i) => {
              const active = i === stageIdx
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => jumpToStage(i)}
                  aria-label={`Jump to stage ${i + 1}: ${s.label}`}
                  aria-current={active ? 'step' : undefined}
                  className="group relative flex items-center justify-center p-1"
                >
                  <span
                    className={cn(
                      'pointer-events-none absolute right-full mr-3 rounded-full border border-caramel/30 bg-cocoa/92 px-3 py-1 text-[10px] font-medium tracking-[0.14em] whitespace-nowrap uppercase shadow-lg backdrop-blur-md transition-all duration-200',
                      active
                        ? 'translate-x-0 text-caramel opacity-0 group-hover:opacity-100'
                        : 'translate-x-1 text-cream/85 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                    )}
                  >
                    {String(i + 1).padStart(2, '0')} &middot; {s.label}
                  </span>
                  <span
                    className={cn(
                      'block rounded-full transition-all duration-300',
                      active
                        ? 'h-5 w-2 bg-caramel shadow-[0_0_10px_var(--caramel)]'
                        : 'size-2 bg-cream/25 group-hover:scale-125 group-hover:bg-cream/70',
                    )}
                  />
                </button>
              )
            })}
          </nav>

          {/* Compact Mobile Horizontal 10-Stage Selector Dots (< md screens) */}
          <nav
            aria-label="Mobile production stages"
            className={cn(
              'pointer-events-auto mb-3 flex w-fit items-center gap-1.5 rounded-full border border-cream/12 bg-cocoa/70 px-2.5 py-1.5 backdrop-blur-md md:hidden',
              isFinale && 'mx-auto',
            )}
          >
            {STAGES.map((s, i) => {
              const active = i === stageIdx
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => jumpToStage(i)}
                  aria-label={`Jump to stage ${i + 1}: ${s.label}`}
                  aria-current={active ? 'step' : undefined}
                  className="flex items-center justify-center p-0.5"
                >
                  <span
                    className={cn(
                      'block rounded-full transition-all duration-300',
                      active ? 'h-1.5 w-4 bg-caramel shadow-[0_0_8px_var(--caramel)]' : 'size-1.5 bg-cream/25',
                    )}
                  />
                </button>
              )
            })}
          </nav>

          {/* Bottom Fluid Typography */}
          <div className={cn('flex items-end justify-between gap-4 sm:gap-6', isFinale && 'justify-center text-center')}>
            <AnimatePresence mode="wait">
              {isFinale ? (
                <motion.div
                  key="stage-finale"
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="flex max-w-2xl flex-col items-center gap-2 sm:gap-3"
                >
                  <span className="text-[10px] font-medium tracking-[0.26em] text-caramel uppercase sm:text-[11px]">
                    10 &mdash; The Hero Cookie
                  </span>
                  <h1 className="font-serif text-[clamp(2rem,6.5vw,3.75rem)] leading-[0.98] tracking-tight text-balance text-cream">
                    {renderHighlightedHeadline(stage.headline, stage.highlight)}
                  </h1>
                </motion.div>
              ) : (
                <motion.div
                  key={`stage-${stageIdx}`}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="flex max-w-xl flex-col gap-2 sm:gap-2.5 md:pr-10"
                >
                  <span className="flex items-center gap-2 text-[10px] font-medium tracking-[0.24em] text-caramel uppercase sm:gap-2.5 sm:text-[11px]">
                    <span aria-hidden="true" className="h-px w-5 bg-caramel/70 sm:w-6" />
                    {String(stageIdx + 1).padStart(2, '0')} &mdash; {stage.label}
                  </span>
                  <h1 className="font-serif text-[clamp(1.65rem,5.2vw,3.35rem)] leading-[1.03] tracking-tight text-balance text-cream">
                    {renderHighlightedHeadline(stage.headline, stage.highlight)}
                  </h1>
                  <p className="max-w-md text-xs leading-relaxed text-pretty text-cream/75 sm:text-sm">
                    {stage.caption}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {stageIdx === 0 && (
              <div className="hidden shrink-0 flex-col items-end gap-1.5 pr-16 text-right md:flex lg:pr-20">
                <span className="text-[10px] tracking-[0.26em] text-caramel/85 uppercase">Scroll to bake</span>
                <span aria-hidden="true" className="h-8 w-px animate-pulse bg-gradient-to-b from-caramel to-transparent" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
