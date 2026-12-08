'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { LazyProductScene } from '@/components/three/lazy'
import { Eyebrow, SplitHeading } from '@/components/site/motion'
import type { Product } from '@/lib/products'
import { cn } from '@/lib/utils'

export function ProductExplorer({ products, title, highlight }: { products: Product[]; title: string; highlight: string[] }) {
  const [index, setIndex] = useState(0)
  const product = products[index]

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    const found = products.findIndex((p) => p.slug === hash)
    if (found >= 0) {
      setIndex(found)
      document.getElementById('showcase')?.scrollIntoView()
    }
  }, [products])

  return (
    <section id="showcase" className="scroll-mt-24 bg-cocoa py-20 sm:py-28 lg:py-36" aria-labelledby="explorer-title">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-12 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <Eyebrow>Individual showcase</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="max-w-2xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div
            role="tablist"
            aria-label="Choose a product"
            aria-orientation="vertical"
            className="flex snap-x gap-2 overflow-x-auto pb-2 lg:col-span-3 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {products.map((p, i) => (
              <button
                key={p.slug}
                id={p.slug}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-controls="explorer-panel"
                onClick={() => setIndex(i)}
                className={cn(
                  'flex shrink-0 snap-start scroll-mt-28 items-center gap-3 rounded-2xl border p-2 pr-4 text-left transition-all duration-300',
                  i === index
                    ? 'border-caramel bg-espresso shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
                    : 'border-cream/10 bg-chocolate/35 hover:border-cream/30',
                )}
              >
                <span className="relative size-11 shrink-0 overflow-hidden rounded-xl sm:size-12">
                  <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className={cn('text-xs whitespace-nowrap sm:text-sm', i === index ? 'font-medium text-cream' : 'text-cream/70')}>
                  {p.name}
                </span>
              </button>
            ))}
          </div>

          <div id="explorer-panel" role="tabpanel" aria-live="polite" className="grid items-center gap-8 md:grid-cols-2 lg:col-span-9">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream/10 bg-gradient-to-b from-chocolate/80 via-cocoa/95 to-cocoa shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:aspect-square">
              <LazyProductScene product={product} className="h-full w-full" />
              <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-cream/10 bg-cocoa/75 px-4 py-1.5 text-[11px] whitespace-nowrap text-cream/75 backdrop-blur-md">
                Drag to rotate &middot; Tap to {product.category === 'cookie' ? 'break' : 'split'}
              </p>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={product.slug}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-5 sm:gap-6"
              >
                <p className="font-serif text-base text-caramel italic sm:text-lg">{product.tagline}</p>
                <h3 className="font-serif text-3xl text-cream sm:text-4xl lg:text-5xl">{product.name}</h3>
                <p className="text-sm leading-relaxed text-cream/70 sm:text-base">{product.description}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Flavour notes">
                  {product.notes.map((n) => (
                    <li key={n} className="rounded-full border border-cream/15 bg-chocolate/40 px-4 py-1.5 text-xs text-cream/85">
                      {n}
                    </li>
                  ))}
                </ul>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream/10">
                  <Image
                    src={product.image}
                    alt={`${product.name} photographed on a dark plate`}
                    fill
                    sizes="(min-width: 1024px) 32vw, 92vw"
                    className="object-cover"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
