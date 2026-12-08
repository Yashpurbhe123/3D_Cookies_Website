'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '@/lib/products'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const reduced = useReducedMotion()
  const href = `/${product.category === 'cookie' ? 'cookies' : 'brownies'}#${product.slug}`
  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: (index % 5) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col gap-4"
    >
      <Link href={href} className="flex flex-col gap-4 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-chocolate">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110 group-hover:rotate-2"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-cocoa/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="absolute top-4 right-4 flex size-10 translate-y-2 items-center justify-center rounded-full bg-caramel text-cocoa opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
          <p className="absolute right-4 bottom-4 left-4 translate-y-3 text-sm leading-relaxed text-cream opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            {product.tagline}
          </p>
        </div>
        <div className="flex items-baseline justify-between gap-3 px-1">
          <h3 className="font-serif text-xl text-cream">{product.name}</h3>
          <span className="text-[10px] tracking-[0.2em] text-caramel uppercase">{product.category}</span>
        </div>
      </Link>
    </motion.article>
  )
}
