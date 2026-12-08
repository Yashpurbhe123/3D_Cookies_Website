'use client'

import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { CookingPot, Heart, Sparkles, Wheat } from 'lucide-react'
import { Eyebrow, SplitHeading } from '@/components/site/motion'

const values = [
  { icon: CookingPot, title: 'Freshly Crafted', body: 'Baked in small batches so every cookie and brownie leaves the oven at its peak.' },
  { icon: Wheat, title: 'Premium Ingredients', body: 'Real butter, rich cocoa, proper vanilla and chocolate chosen for depth of flavour.' },
  { icon: Sparkles, title: 'Irresistible Flavours', body: 'From the classic chip to a molten Belgian-style brownie, each recipe has its own character.' },
  { icon: Heart, title: 'Made With Love', body: 'Hand-scooped, hand-cut and checked with care. You can taste the attention.' },
]

function ValueCard({ value, index }: { value: (typeof values)[number]; index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const reduced = useReducedMotion()
  const Icon = value.icon

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`
    ref.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    ref.current.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <motion.li
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={reduced ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border border-cream/10 bg-chocolate p-6 transition-[transform,border-color] duration-300 ease-out hover:border-caramel/50 sm:p-7 lg:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(380px circle at var(--mx) var(--my), color-mix(in oklab, var(--caramel) 16%, transparent), transparent 60%)' }}
      />
      <div className="relative flex items-center justify-between">
        <span className="flex size-13 items-center justify-center rounded-2xl bg-espresso text-caramel transition-transform duration-700 group-hover:rotate-[360deg] group-hover:bg-caramel group-hover:text-cocoa">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <span className="text-xs font-medium tracking-[0.2em] text-cream/25">0{index + 1}</span>
      </div>
      <div className="relative flex flex-col gap-2.5">
        <h3 className="font-serif text-xl text-cream sm:text-2xl">{value.title}</h3>
        <p className="text-sm leading-relaxed text-cream/65">{value.body}</p>
      </div>
    </motion.li>
  )
}

export function Values() {
  return (
    <section className="bg-cocoa py-20 sm:py-28 lg:py-36" aria-labelledby="values-title">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:gap-16 sm:px-6 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-4 sm:gap-5">
            <Eyebrow>Why Sweet Bite</Eyebrow>
            <SplitHeading
              text="Small details. Big flavour."
              italicWords={['Big']}
              className="max-w-xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cream/65 sm:text-base">
            Four promises that shape every tray we bake, from the first scoop of dough to the last glossy drip.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
          {values.map((v, i) => (
            <ValueCard key={v.title} value={v} index={i} />
          ))}
        </ul>
      </div>
    </section>
  )
}
