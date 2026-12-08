'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { brownies, cookies } from '@/lib/products'
import { VegBadge } from '@/components/site/veg-badge'
import { cn } from '@/lib/utils'

type Photo = { src: string; alt: string; group: 'cookies' | 'brownies' | 'kitchen' }

const photos: Photo[] = [
  ...cookies.map((c) => ({ src: c.image, alt: c.name, group: 'cookies' as const })),
  ...brownies.map((b) => ({ src: b.image, alt: b.name, group: 'brownies' as const })),
  { src: '/images/chocolate-pour.png', alt: 'Melted chocolate pouring', group: 'kitchen' },
  { src: '/images/ingredients.png', alt: 'Pure vegetarian baking ingredients', group: 'kitchen' },
  { src: '/images/baker-hands.png', alt: "A baker's hands shaping eggless dough", group: 'kitchen' },
  { src: '/images/oven-tray.png', alt: 'Fresh eggless cookies on an oven tray', group: 'kitchen' },
  { src: '/images/cookie-stack.png', alt: 'A stack of eggless cookies', group: 'cookies' },
  { src: '/images/brownie-cross-section.png', alt: 'Eggless brownie cross-section', group: 'brownies' },
]

const filters = ['all', 'cookies', 'brownies', 'kitchen'] as const
const filterCounts: Record<(typeof filters)[number], number> = {
  all: photos.length,
  cookies: photos.filter((p) => p.group === 'cookies').length,
  brownies: photos.filter((p) => p.group === 'brownies').length,
  kitchen: photos.filter((p) => p.group === 'kitchen').length,
}

export function GalleryGrid() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('all')
  const [open, setOpen] = useState<number | null>(null)
  const visible = photos.filter((p) => filter === 'all' || p.group === filter)

  const handleFilter = (next: (typeof filters)[number]) => {
    setOpen(null)
    setFilter(next)
  }

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + visible.length) % visible.length)),
    [visible.length],
  )

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open, step])

  return (
    <section className="bg-cocoa py-16 sm:py-20 lg:py-28" aria-label="Photo gallery">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:gap-10 sm:px-6 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="luxury-panel flex w-fit flex-wrap gap-1.5 rounded-full border border-cream/12 bg-chocolate/55 p-1.5" role="group" aria-label="Filter photos">
            {filters.map((f) => {
              const active = filter === f
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilter(f)}
                  className={cn(
                    'relative flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium tracking-wide capitalize transition-colors sm:text-sm',
                    active ? 'text-cocoa' : 'text-cream/75 hover:text-cream',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-caramel shadow-md"
                    />
                  )}
                  <span className="relative z-10">{f}</span>
                  <span
                    className={cn(
                      'relative z-10 text-[10px] tabular-nums',
                      active ? 'text-cocoa/75' : 'text-caramel/75',
                    )}
                  >
                    {filterCounts[f]}
                  </span>
                </button>
              )
            })}
          </div>
          <VegBadge label="100% Eggless • Pure Veg" />
        </div>
        <motion.ul layout className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          <AnimatePresence>
            {visible.map((p, i) => (
              <motion.li
                layout
                key={p.src}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45 }}
                className="mb-4 break-inside-avoid"
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="luxury-panel group relative block w-full overflow-hidden rounded-3xl border border-cream/10 transition-colors hover:border-caramel/45"
                >
                  <span className={cn('relative block', i % 3 === 0 ? 'aspect-[4/5]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/3]')}>
                    <Image
                      src={p.src}
                      alt={p.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
                      className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                    />
                  </span>
                  <span className="absolute top-3.5 right-3.5 flex size-9 items-center justify-center rounded-full border border-cream/15 bg-cocoa/75 text-cream opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="size-4" aria-hidden="true" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-cocoa/95 via-cocoa/75 to-transparent p-5 text-left transition-transform duration-500 group-hover:translate-y-0">
                    <span className="mb-1 block text-[10px] tracking-[0.2em] text-caramel uppercase">{p.group}</span>
                    <span className="block font-serif text-lg text-cream">{p.alt}</span>
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <AnimatePresence>
        {open !== null && visible[open] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={visible[open].alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-4 bg-cocoa/95 p-4 backdrop-blur-xl"
            onClick={() => setOpen(null)}
          >
            <motion.div
              key={visible[open].src}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="luxury-panel relative aspect-square w-full max-w-2xl overflow-hidden rounded-3xl border border-cream/15 sm:aspect-[4/3]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={visible[open].src} alt={visible[open].alt} fill sizes="90vw" className="object-cover" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-cocoa/90 via-cocoa/45 to-transparent p-5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] tracking-[0.22em] text-caramel uppercase">{visible[open].group}</span>
                  <p className="font-serif text-lg text-cream sm:text-xl">{visible[open].alt}</p>
                </div>
                <span className="text-xs text-caramel tabular-nums">
                  {String(open + 1).padStart(2, '0')} / {String(visible.length).padStart(2, '0')}
                </span>
              </div>
            </motion.div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-w-2xl items-center gap-2 overflow-x-auto rounded-2xl border border-cream/12 bg-chocolate/75 p-2 backdrop-blur-md"
              aria-label="Photo filmstrip"
            >
              {visible.map((thumb, idx) => (
                <button
                  key={thumb.src}
                  type="button"
                  onClick={() => setOpen(idx)}
                  aria-label={`View ${thumb.alt}`}
                  className={cn(
                    'relative size-12 shrink-0 overflow-hidden rounded-xl border transition-all sm:size-14',
                    idx === open
                      ? 'scale-105 border-caramel ring-2 ring-caramel/40'
                      : 'border-cream/15 opacity-55 hover:opacity-100',
                  )}
                >
                  <Image src={thumb.src} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOpen(null)}
              className="absolute top-5 right-5 flex size-12 items-center justify-center rounded-full border border-cream/15 bg-cocoa/70 text-cream backdrop-blur-md hover:border-caramel"
              autoFocus
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Close</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
              className="absolute left-4 flex size-12 items-center justify-center rounded-full border border-cream/15 bg-cocoa/70 text-cream backdrop-blur-md hover:border-caramel"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
              <span className="sr-only">Previous</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
              className="absolute right-4 flex size-12 items-center justify-center rounded-full border border-cream/15 bg-cocoa/70 text-cream backdrop-blur-md hover:border-caramel"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
              <span className="sr-only">Next</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
