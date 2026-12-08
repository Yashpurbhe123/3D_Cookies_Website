'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react'
import { ProductStage } from '@/components/three/product-stage'
import { CtaLink, Eyebrow, SplitHeading } from '@/components/site/motion'
import { VegBadge } from '@/components/site/veg-badge'
import type { Product, SensoryProfile } from '@/lib/products'
import { cn } from '@/lib/utils'

const PROFILE_LABELS: { key: keyof SensoryProfile; label: string }[] = [
  { key: 'crunch', label: 'Edge Crunch' },
  { key: 'melt', label: 'Centre Melt' },
  { key: 'cocoa', label: 'Cocoa Depth' },
  { key: 'richness', label: 'Richness' },
]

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

  const step = (delta: number) => setIndex((i) => (i + delta + products.length) % products.length)

  return (
    <section id="showcase" className="scroll-mt-24 bg-cocoa py-16 sm:py-24 lg:py-28" aria-label="Individual 3D tasting room">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-12 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <Eyebrow>Individual 3D tasting room</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="max-w-2xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-8">
          <div
            role="tablist"
            aria-label="Choose a product"
            aria-orientation="vertical"
            className="flex snap-x gap-2.5 overflow-x-auto pb-2 lg:sticky lg:top-28 lg:col-span-3 lg:flex-col lg:overflow-visible lg:pb-0"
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
                  'group relative flex shrink-0 snap-start scroll-mt-28 items-center gap-3 overflow-hidden rounded-2xl border p-2.5 pr-4 text-left transition-all duration-300',
                  i === index
                    ? 'luxury-panel border-caramel/60 bg-gradient-to-r from-espresso to-chocolate'
                    : 'border-cream/10 bg-chocolate/35 hover:border-cream/30 hover:bg-chocolate/60',
                )}
              >
                {i === index && (
                  <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-caramel" />
                )}
                <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-cream/10 sm:size-12">
                  <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="flex flex-col">
                  <span className={cn('text-xs whitespace-nowrap sm:text-sm', i === index ? 'font-semibold text-cream' : 'text-cream/75')}>
                    {p.name}
                  </span>
                  <span className="hidden text-[10px] tracking-[0.12em] text-caramel/75 uppercase lg:block">
                    0{i + 1} &middot; Eggless
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div id="explorer-panel" role="tabpanel" aria-live="polite" className="grid items-start gap-8 md:grid-cols-2 lg:col-span-9">
            <div className="md:sticky md:top-28">
              <ProductStage product={product} glow={product.category === 'cookie' ? 'caramel' : 'espresso'} />
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={product.slug}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="luxury-panel flex flex-col gap-4 rounded-[2rem] border border-cream/10 bg-gradient-to-b from-chocolate/75 to-cocoa/80 p-6 sm:gap-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <VegBadge label="100% Eggless • Pure Veg" />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous flavour"
                      className="flex size-8 items-center justify-center rounded-full border border-cream/15 text-cream/75 transition hover:border-caramel hover:text-caramel"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <span className="min-w-[3.2rem] text-center font-serif text-xs text-caramel/85 italic">
                      0{index + 1} / 0{products.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next flavour"
                      className="flex size-8 items-center justify-center rounded-full border border-cream/15 text-cream/75 transition hover:border-caramel hover:text-caramel"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                </div>
                <p className="font-serif text-base text-caramel italic sm:text-lg">{product.tagline}</p>
                <h3 className="font-serif text-3xl text-cream sm:text-4xl">{product.name}</h3>
                <p className="text-sm leading-relaxed text-cream/75 sm:text-base">{product.description}</p>
                <ul className="flex flex-wrap gap-2" aria-label="Flavour notes">
                  {product.notes.map((n) => (
                    <li key={n} className="rounded-full border border-caramel/25 bg-cocoa/60 px-4 py-1.5 text-xs text-cream/90">
                      {n}
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-2 gap-x-5 gap-y-3 border-y border-cream/10 py-4" aria-label="Tasting profile">
                  {PROFILE_LABELS.map((item, idx) => {
                    const value = product.profile[item.key]
                    return (
                      <div key={item.key} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] tracking-[0.12em] uppercase">
                          <span className="text-cream/60">{item.label}</span>
                          <span className="font-serif text-caramel italic">{value}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-cream/10">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-caramel/70 to-caramel"
                            initial={{ width: 0 }}
                            animate={{ width: `${value}%` }}
                            transition={{ duration: 0.35, delay: 0.03 + idx * 0.02, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-caramel/20 bg-cocoa/65 px-4 py-3 text-xs text-cream/85 sm:text-sm">
                  <Flame className="size-4 shrink-0 text-caramel" aria-hidden="true" />
                  <span>{product.serving}</span>
                </div>

                <div className="group luxury-panel relative aspect-[16/9] overflow-hidden rounded-2xl border border-cream/12">
                  <Image
                    src={product.image}
                    alt={`${product.name} photographed on a dark plate`}
                    fill
                    sizes="(min-width: 1024px) 32vw, 92vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/75 via-transparent to-transparent" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="text-xs tracking-[0.16em] text-cream/55 uppercase">Freshly baked daily</span>
                  <CtaLink href={`/contact?item=${product.slug}`}>Order This Flavour</CtaLink>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
