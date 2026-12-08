'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '@/lib/products'
import { VegMark } from './veg-badge'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const reduced = useReducedMotion()
  const href = `/${product.category === 'cookie' ? 'cookies' : 'brownies'}#${product.slug}`

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.38, delay: (index % 5) * 0.035, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col gap-3.5 transition-transform duration-500 ease-out hover:-translate-y-1.5"
    >
      <Link
        href={href}
        className="flex flex-col gap-3.5 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <div className="luxury-panel relative aspect-[4/5] overflow-hidden rounded-3xl border border-cream/12 bg-chocolate transition-all duration-500 group-hover:border-caramel/55 group-hover:shadow-[0_28px_64px_rgba(0,0,0,0.6)]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, (min-width: 640px) 46vw, 92vw"
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110 group-hover:rotate-1"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-cocoa/95 via-cocoa/30 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
          />

          {/* Top badges: Pure Veg indicator + Interactive Arrow */}
          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-cocoa/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-emerald-200 uppercase backdrop-blur-md">
              <VegMark className="size-3" />
              <span>Eggless</span>
            </span>
            <span className="flex size-9 translate-y-1 items-center justify-center rounded-full bg-caramel text-cocoa opacity-0 shadow-lg transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </div>

          <div className="absolute right-4 bottom-4 left-4 flex flex-col gap-2 transition-all duration-500">
            <p className="text-xs leading-relaxed text-cream/90 opacity-90 transition-opacity group-hover:opacity-100 sm:text-sm">
              {product.tagline}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {product.notes.slice(0, 2).map((note) => (
                <span
                  key={note}
                  className="rounded-full border border-cream/15 bg-cocoa/75 px-2.5 py-0.5 text-[10px] text-cream/85 backdrop-blur"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 px-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif text-lg text-cream transition-colors group-hover:text-caramel sm:text-xl">
              {product.name}
            </h3>
            <span className="shrink-0 text-[10px] tracking-[0.2em] text-caramel uppercase">{product.category}</span>
          </div>
          <span className="text-[11px] tracking-[0.14em] text-cream/40 uppercase transition-colors group-hover:text-caramel/85">
            Inspect in 3D &rarr;
          </span>
        </div>
      </Link>
    </motion.article>
  )
}
