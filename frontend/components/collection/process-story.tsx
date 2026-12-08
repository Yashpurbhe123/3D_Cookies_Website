'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Eyebrow, SplitHeading } from '@/components/site/motion'
import { cn } from '@/lib/utils'

export type ProcessStep = { title: string; body: string; image: string; alt: string }

export function ProcessStory({ title, highlight, steps }: { title: string; highlight: string[]; steps: ProcessStep[] }) {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length))))
  })

  const jumpToStep = (i: number) => {
    document.getElementById(`process-step-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section ref={ref} className="bg-cocoa py-20 sm:py-28 lg:py-36">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-14 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <Eyebrow>The making</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="max-w-2xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
        </div>
        <div className="grid gap-10 md:grid-cols-2 lg:gap-14">
          <div className="luxury-panel sticky top-28 hidden aspect-[4/5] overflow-hidden rounded-[2rem] border border-cream/12 md:block">
            {steps.map((s, i) => (
              <motion.div
                key={s.image}
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.08 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image src={s.image} alt={s.alt} fill sizes="45vw" className="object-cover" />
              </motion.div>
            ))}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/90 via-cocoa/20 to-transparent" />
            <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] tracking-[0.22em] text-caramel uppercase">
                  Step 0{active + 1} / 0{steps.length}
                </span>
                <p className="font-serif text-xl text-cream">{steps[active]?.title}</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-cream/15 bg-cocoa/75 p-1.5 backdrop-blur-md">
                {steps.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Jump to ${s.title}`}
                    onClick={() => jumpToStep(i)}
                    className={cn(
                      'size-2.5 rounded-full transition-all duration-300',
                      i === active ? 'w-6 bg-caramel' : 'bg-cream/25 hover:bg-cream/55',
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
          <ol className="flex flex-col">
            {steps.map((s, i) => (
              <li
                id={`process-step-${i}`}
                key={s.title}
                onClick={() => jumpToStep(i)}
                className={cn(
                  'relative flex min-h-[45svh] cursor-pointer flex-col justify-center gap-4 border-t py-8 pl-6 transition-colors sm:gap-5 sm:py-10 md:min-h-[65svh]',
                  i === active ? 'border-caramel/45' : 'border-cream/10 hover:border-cream/25',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full transition-all duration-300',
                    i === active ? 'scale-125 bg-caramel shadow-[0_0_12px_var(--caramel)]' : 'bg-cream/20',
                  )}
                />
                <div className="luxury-panel relative aspect-[4/3] overflow-hidden rounded-2xl border border-cream/12 md:hidden">
                  <Image src={s.image} alt={s.alt} fill sizes="92vw" className="object-cover" />
                </div>
                <span className={cn('text-xs tracking-[0.25em] uppercase transition-colors', i === active ? 'text-caramel' : 'text-cream/40')}>
                  Step 0{i + 1}
                </span>
                <h3 className={cn('font-serif text-2xl transition-colors sm:text-3xl md:text-4xl lg:text-5xl', i === active ? 'text-cream' : 'text-cream/40')}>
                  {s.title}
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-cream/65 sm:text-base">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
