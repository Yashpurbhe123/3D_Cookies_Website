'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Expand, Film, LayoutGrid, Play } from 'lucide-react'
import { VegBadge } from '@/components/site/veg-badge'
import { cn } from '@/lib/utils'
import { GALLERY_FILTERS, GALLERY_PHOTOS, type GalleryPhoto } from './gallery-data'
import { GalleryHero } from './gallery-hero'
import { GalleryLightbox, GallerySpotlightStage } from './gallery-spotlight'

type FilterId = (typeof GALLERY_FILTERS)[number]['id']
type ViewMode = 'bento' | 'cinema'

type BentoCellLayout = {
  colClass: string
  heightClass: string
}

/** Assigns hole-free 12-column asymmetric Bento rows for any visible photo count. */
function assignBentoLayouts(count: number): BentoCellLayout[] {
  const result: BentoCellLayout[] = []
  let remaining = count
  let rowIdx = 0

  const spanClass = (cols: number) => {
    switch (cols) {
      case 12:
        return 'sm:col-span-2 lg:col-span-12'
      case 7:
        return 'sm:col-span-1 lg:col-span-7'
      case 6:
        return 'sm:col-span-1 lg:col-span-6'
      case 5:
        return 'sm:col-span-1 lg:col-span-5'
      default:
        return 'sm:col-span-1 lg:col-span-4'
    }
  }

  while (remaining > 0) {
    if (remaining === 1) {
      result.push({ colClass: spanClass(12), heightClass: 'h-[300px] sm:h-[360px] lg:h-[420px]' })
      remaining -= 1
    } else if (remaining === 2) {
      const cols = rowIdx % 2 === 0 ? [6, 6] : [7, 5]
      cols.forEach((c) => result.push({ colClass: spanClass(c), heightClass: 'h-[290px] sm:h-[340px] lg:h-[380px]' }))
      remaining -= 2
    } else if (remaining === 4 || remaining === 6) {
      const cols = rowIdx % 2 === 0 ? [7, 5] : [5, 7]
      cols.forEach((c) => result.push({ colClass: spanClass(c), heightClass: 'h-[290px] sm:h-[340px] lg:h-[385px]' }))
      remaining -= 2
    } else if (remaining === 3 || (rowIdx % 2 === 1 && remaining >= 5)) {
      const trio = [4, 4, 4]
      trio.forEach((c) => result.push({ colClass: spanClass(c), heightClass: 'h-[290px] sm:h-[320px] lg:h-[345px]' }))
      remaining -= 3
    } else {
      const cols = rowIdx % 4 === 0 ? [7, 5] : [5, 7]
      cols.forEach((c) => result.push({ colClass: spanClass(c), heightClass: 'h-[290px] sm:h-[340px] lg:h-[390px]' }))
      remaining -= 2
    }
    rowIdx += 1
  }

  // Span first highlight card full width on 2-column tablets when item count is odd
  if (count % 2 === 1 && result.length > 1) {
    result[0] = {
      colClass: result[0].colClass.replace('sm:col-span-1', 'sm:col-span-2'),
      heightClass: result[0].heightClass,
    }
  }

  return result
}

function BentoTiltCard({
  photo,
  layout,
  index,
  reducedMotion,
  onOpen,
}: {
  photo: GalleryPhoto
  layout: BentoCellLayout
  index: number
  reducedMotion: boolean
  onOpen: (index: number) => void
}) {
  const cardRef = useRef<HTMLButtonElement>(null)
  const glareRef = useRef<HTMLSpanElement>(null)

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 7
    const ry = (px - 0.5) * 8
    cardRef.current.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1)`
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(320px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 243, 226, 0.2), transparent 65%)`
    }
  }

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    }
    if (glareRef.current) {
      glareRef.current.style.background = 'transparent'
    }
  }

  return (
    <motion.li
      layout
      initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.38, delay: Math.min(0.24, index * 0.03), ease: [0.16, 1, 0.3, 1] }}
      className={layout.colClass}
    >
      <button
        ref={cardRef}
        type="button"
        onClick={() => onOpen(index)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ transformStyle: 'preserve-3d' }}
        className={cn(
          'luxury-panel group relative block w-full overflow-hidden rounded-[1.75rem] border border-cream/12 bg-chocolate/60 text-left transition-[transform,border-color] duration-300 ease-out hover:border-caramel/50',
          layout.heightClass,
        )}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          loading={index < 2 ? 'eager' : undefined}
          sizes="(min-width: 1024px) 52vw, (min-width: 640px) 48vw, 94vw"
          className="object-cover transition-transform duration-[1.3s] ease-out group-hover:scale-108"
        />

        {/* Dynamic mouse-tracking glaze sheen */}
        <span
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Editorial bottom contrast veil */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/95 via-cocoa/25 to-cocoa/15 transition-opacity duration-300"
        />

        {/* Top pills */}
        <span className="absolute top-4 left-4 rounded-full border border-cream/15 bg-cocoa/75 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-caramel uppercase backdrop-blur-md">
          {photo.badge}
        </span>

        <span className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full border border-cream/15 bg-cocoa/75 text-cream opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-caramel group-hover:text-caramel group-hover:opacity-100">
          <Expand className="size-4" aria-hidden="true" />
        </span>

        {/* Bottom Caption & Sliding Flavor Notes */}
        <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-5 sm:p-6">
          <span className="flex items-center justify-between gap-2 text-[10px] font-medium tracking-[0.2em] text-caramel uppercase">
            <span>{photo.group}</span>
            <span className="text-cream/45 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
          </span>

          <span className="font-serif text-xl leading-snug text-cream sm:text-2xl">{photo.title}</span>

          <span className="line-clamp-1 text-xs text-cream/70 transition-colors group-hover:text-cream/90">
            {photo.subtitle}
          </span>

          <span className="mt-1 flex flex-wrap gap-1.5 opacity-85 transition-opacity duration-300 group-hover:opacity-100">
            {photo.notes.slice(0, 2).map((n) => (
              <span
                key={n}
                className="rounded-full border border-caramel/25 bg-cocoa/80 px-2.5 py-0.5 text-[10px] text-cream/85 backdrop-blur-sm"
              >
                {n}
              </span>
            ))}
          </span>
        </span>
      </button>
    </motion.li>
  )
}

export function GalleryExperience() {
  const reduced = Boolean(useReducedMotion())
  const [filter, setFilter] = useState<FilterId>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('bento')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const collectionRef = useRef<HTMLElement>(null)

  const visible = useMemo(
    () => GALLERY_PHOTOS.filter((p) => filter === 'all' || p.group === filter),
    [filter],
  )
  const bentoLayouts = useMemo(() => assignBentoLayouts(visible.length), [visible.length])

  const openPhotoById = useCallback(
    (id: string) => {
      const idxInVisible = visible.findIndex((p) => p.id === id)
      if (idxInVisible >= 0) {
        setAutoPlay(false)
        setOpenIndex(idxInVisible)
        return
      }
      // Switch back to all if user clicked a hero/marquee photo outside current filter
      setFilter('all')
      const allIdx = GALLERY_PHOTOS.findIndex((p) => p.id === id)
      setAutoPlay(false)
      setOpenIndex(allIdx >= 0 ? allIdx : 0)
    },
    [visible],
  )

  const handleStartSlideshow = () => {
    setAutoPlay(true)
    setOpenIndex(0)
  }

  const handleFilter = (next: FilterId) => {
    setOpenIndex(null)
    setAutoPlay(false)
    setFilter(next)
  }

  useEffect(() => {
    if (openIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenIndex(null)
        setAutoPlay(false)
      } else if (e.key === 'ArrowRight') {
        setOpenIndex((i) => (i === null ? i : (i + 1) % visible.length))
      } else if (e.key === 'ArrowLeft') {
        setOpenIndex((i) => (i === null ? i : (i - 1 + visible.length) % visible.length))
      } else if (e.key === ' ') {
        e.preventDefault()
        setAutoPlay((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [openIndex, visible.length])

  return (
    <>
      <GalleryHero
        onOpenPhoto={openPhotoById}
        onStartSlideshow={handleStartSlideshow}
        onJumpToGrid={() => collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />

      <section
        id="gallery-collection"
        ref={collectionRef}
        className="relative bg-cocoa py-14 sm:py-20 lg:py-24"
        aria-label="Photo gallery collection"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:gap-10 sm:px-6 md:px-8">
          {/* Interactive Control Dock */}
          <div className="flex flex-col justify-between gap-4 border-b border-cream/10 pb-6 lg:flex-row lg:items-center">
            <div
              className="luxury-panel flex w-fit flex-wrap gap-1.5 rounded-full border border-cream/12 bg-chocolate/55 p-1.5"
              role="group"
              aria-label="Filter photos"
            >
              {GALLERY_FILTERS.map((f) => {
                const active = filter === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilter(f.id)}
                    className={cn(
                      'relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors sm:px-5 sm:text-sm',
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
                    <span className="relative z-10">{f.label}</span>
                    <span className={cn('relative z-10 text-[10px] tabular-nums', active ? 'text-cocoa/75' : 'text-caramel/75')}>
                      {f.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Bento / Cinema View Toggle */}
              <div
                className="flex items-center gap-1 rounded-full border border-cream/12 bg-chocolate/60 p-1"
                role="group"
                aria-label="Gallery view mode"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'bento'}
                  onClick={() => setViewMode('bento')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                    viewMode === 'bento' ? 'bg-caramel text-cocoa' : 'text-cream/75 hover:text-cream',
                  )}
                >
                  <LayoutGrid className="size-3.5" aria-hidden="true" />
                  <span>Editorial Grid</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'cinema'}
                  onClick={() => setViewMode('cinema')}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                    viewMode === 'cinema' ? 'bg-caramel text-cocoa' : 'text-cream/75 hover:text-cream',
                  )}
                >
                  <Film className="size-3.5" aria-hidden="true" />
                  <span>Cinema Stage</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleStartSlideshow}
                className="inline-flex items-center gap-1.5 rounded-full border border-caramel/35 bg-caramel/10 px-4 py-2 text-xs font-semibold tracking-wider text-caramel uppercase transition-colors hover:bg-caramel hover:text-cocoa"
              >
                <Play className="size-3 fill-current" aria-hidden="true" />
                <span>Slideshow</span>
              </button>

              <VegBadge label="Pure Veg" className="hidden xl:inline-flex" />
            </div>
          </div>

          {/* Dynamic Collection Stage */}
          <AnimatePresence mode="wait">
            {viewMode === 'cinema' ? (
              <motion.div
                key={`cinema-${filter}`}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <GallerySpotlightStage
                  photos={visible}
                  onInspect={(idx) => {
                    setAutoPlay(false)
                    setOpenIndex(idx)
                  }}
                />
              </motion.div>
            ) : (
              <motion.ul
                key={`bento-${filter}`}
                layout
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
              >
                <AnimatePresence>
                  {visible.map((p, i) => (
                    <BentoTiltCard
                      key={p.id}
                      photo={p}
                      layout={bentoLayouts[i] ?? { colClass: 'lg:col-span-4', heightClass: 'h-[320px]' }}
                      index={i}
                      reducedMotion={reduced}
                      onOpen={(idx) => {
                        setAutoPlay(false)
                        setOpenIndex(idx)
                      }}
                    />
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {openIndex !== null && (
            <GalleryLightbox
              key="gallery-lightbox"
              photos={visible}
              openIndex={openIndex}
              autoPlay={autoPlay}
              onToggleAutoPlay={() => setAutoPlay((v) => !v)}
              onClose={() => {
                setOpenIndex(null)
                setAutoPlay(false)
              }}
              onSelectIndex={setOpenIndex}
            />
          )}
        </AnimatePresence>
      </section>
    </>
  )
}
