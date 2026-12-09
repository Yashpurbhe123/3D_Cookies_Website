'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react'
import { VegBadge } from '@/components/site/veg-badge'
import type { SensoryProfile } from '@/lib/products'
import { cn } from '@/lib/utils'
import type { GalleryPhoto } from './gallery-data'

function SensoryBars({ profile }: { profile: SensoryProfile }) {
  const rows: { label: string; value: number }[] = [
    { label: 'Crispness', value: profile.crunch },
    { label: 'Molten Melt', value: profile.melt },
    { label: 'Cocoa Depth', value: profile.cocoa },
    { label: 'Richness', value: profile.richness },
  ]
  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="tracking-wider text-cream/65 uppercase">{row.label}</span>
            <span className="font-medium text-caramel tabular-nums">{row.value}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${row.value}%` }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-caramel/75 to-cream"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Interactive inline Cinema Showcase stage for browsing photos with tasting telemetry. */
export function GallerySpotlightStage({
  photos,
  onInspect,
}: {
  photos: GalleryPhoto[]
  onInspect: (index: number) => void
}) {
  const reduced = useReducedMotion()
  const [idx, setIdx] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  const safeIdx = idx % Math.max(1, photos.length)
  const active = photos[safeIdx]

  useEffect(() => {
    setIdx(0)
  }, [photos.length])

  useEffect(() => {
    if (!autoPlay || reduced || photos.length <= 1) return
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % photos.length)
    }, 4800)
    return () => window.clearInterval(id)
  }, [autoPlay, reduced, photos.length])

  if (!active) return null

  return (
    <div className="flex flex-col gap-5">
      <div className="luxury-panel grid overflow-hidden rounded-[2rem] border border-caramel/25 bg-gradient-to-br from-chocolate/80 via-cocoa/90 to-[#0e0604] lg:grid-cols-12">
        {/* Main Cinema Stage Image */}
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/11] lg:col-span-7 lg:aspect-auto lg:min-h-[520px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={reduced ? false : { opacity: 0.25, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full"
            >
              <Image
                src={active.src}
                alt={active.alt}
                fill
                loading="eager"
                sizes="(min-width: 1024px) 58vw, 95vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/80 via-transparent to-cocoa/25"
          />

          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="rounded-full border border-caramel/35 bg-cocoa/80 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-caramel uppercase backdrop-blur-md">
              {active.badge}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(safeIdx)}
            aria-label={`Open ${active.title} fullscreen`}
            className="group absolute top-4 right-4 flex items-center gap-2 rounded-full border border-cream/20 bg-cocoa/75 px-3.5 py-2 text-xs font-medium text-cream backdrop-blur-md transition-all hover:border-caramel hover:text-caramel"
          >
            <Expand className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Inspect</span>
          </button>

          {/* Auto-play subtle progress line */}
          {autoPlay && !reduced && photos.length > 1 && (
            <motion.span
              key={`progress-${active.id}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 4.8, ease: 'linear' }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-caramel to-cream"
            />
          )}
        </div>

        {/* Tasting Dossier & Transport Controls */}
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-10">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium tracking-[0.22em] text-caramel uppercase">
                {String(safeIdx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')} &middot; {active.group}
              </span>
              <VegBadge label="Eggless Veg" />
            </div>

            <div>
              <h2 className="font-serif text-3xl leading-tight text-cream sm:text-4xl">{active.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-cream/75 sm:text-base">{active.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {active.notes.map((note) => (
                <span
                  key={note}
                  className="rounded-full border border-caramel/25 bg-caramel/10 px-3 py-1 text-xs font-medium text-cream/90"
                >
                  {note}
                </span>
              ))}
            </div>

            {active.profile ? (
              <div className="rounded-2xl border border-cream/10 bg-cocoa/55 p-4">
                <SensoryBars profile={active.profile} />
              </div>
            ) : (
              <div className="rounded-2xl border border-cream/10 bg-cocoa/55 p-4 text-xs leading-relaxed text-cream/70">
                <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-caramel uppercase">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Kitchen Standard
                </span>
                Baked in small-batch stone ovens using cultured butter and single-origin chocolate, completely free of eggs.
              </div>
            )}

            {active.serving && (
              <p className="text-xs tracking-wide text-caramel/85">
                <span className="text-cream/45 uppercase">Note &middot; </span>
                {active.serving}
              </p>
            )}
          </div>

          {/* Cinema Transport Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 pt-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + photos.length) % photos.length)}
                aria-label="Previous photo"
                className="flex size-10 items-center justify-center rounded-full border border-cream/15 bg-cocoa/70 text-cream transition-colors hover:border-caramel hover:text-caramel"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? 'Pause showcase autoplay' : 'Resume showcase autoplay'}
                className="flex h-10 items-center gap-2 rounded-full border border-cream/15 bg-cocoa/70 px-4 text-xs font-medium text-cream/90 transition-colors hover:border-caramel hover:text-caramel"
              >
                {autoPlay ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                <span>{autoPlay ? 'Auto' : 'Paused'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % photos.length)}
                aria-label="Next photo"
                className="flex size-10 items-center justify-center rounded-full border border-cream/15 bg-cocoa/70 text-cream transition-colors hover:border-caramel hover:text-caramel"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>

            <Link
              href={active.group === 'cookies' ? '/cookies' : '/brownies'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-caramel uppercase transition-colors hover:text-cream"
            >
              <span>Shop {active.group}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Filmstrip Selector */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2" aria-label="Cinema filmstrip">
        {photos.map((thumb, tIdx) => {
          const isCurrent = tIdx === safeIdx
          return (
            <button
              key={thumb.id}
              type="button"
              onClick={() => setIdx(tIdx)}
              aria-label={`Select ${thumb.title}`}
              aria-pressed={isCurrent}
              className={cn(
                'group relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl border transition-all duration-300 sm:h-20 sm:w-28',
                isCurrent
                  ? 'border-caramel ring-2 ring-caramel/35'
                  : 'border-cream/12 opacity-55 hover:border-cream/35 hover:opacity-100',
              )}
            >
              <Image src={thumb.src} alt="" fill sizes="112px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Upgraded Split-View Cinema Modal Lightbox with auto-play slideshow & zoom fit toggle. */
export function GalleryLightbox({
  photos,
  openIndex,
  autoPlay,
  onToggleAutoPlay,
  onClose,
  onSelectIndex,
}: {
  photos: GalleryPhoto[]
  openIndex: number | null
  autoPlay: boolean
  onToggleAutoPlay: () => void
  onClose: () => void
  onSelectIndex: (idx: number) => void
}) {
  const reduced = useReducedMotion()
  const [containFit, setContainFit] = useState(false)

  const current = openIndex !== null ? photos[openIndex] : null

  useEffect(() => {
    if (openIndex === null || !autoPlay || reduced || photos.length <= 1) return
    const timer = window.setInterval(() => {
      onSelectIndex((openIndex + 1) % photos.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [openIndex, autoPlay, reduced, photos.length, onSelectIndex])

  if (openIndex === null || !current) return null

  const step = (delta: number) => onSelectIndex((openIndex + delta + photos.length) % photos.length)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-4 bg-cocoa/95 p-3 backdrop-blur-2xl sm:p-6"
      onClick={onClose}
    >
      {/* Top Floating Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-6xl items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-caramel/35 bg-chocolate/80 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-caramel uppercase">
            {String(openIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </span>
          <span className="hidden text-xs tracking-wider text-cream/65 uppercase sm:inline">{current.group}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoPlay}
            aria-label={autoPlay ? 'Pause slideshow' : 'Start slideshow'}
            className={cn(
              'flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium backdrop-blur-md transition-colors',
              autoPlay
                ? 'border-caramel bg-caramel text-cocoa'
                : 'border-cream/20 bg-cocoa/75 text-cream hover:border-caramel hover:text-caramel',
            )}
          >
            {autoPlay ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{autoPlay ? 'Playing' : 'Slideshow'}</span>
          </button>

          <button
            type="button"
            onClick={() => setContainFit((v) => !v)}
            aria-label={containFit ? 'Fill frame' : 'Fit full image'}
            title={containFit ? 'Fill frame' : 'Fit full image'}
            className="flex size-10 items-center justify-center rounded-full border border-cream/20 bg-cocoa/75 text-cream backdrop-blur-md transition-colors hover:border-caramel hover:text-caramel"
          >
            {containFit ? <Maximize2 className="size-4" aria-hidden="true" /> : <Minimize2 className="size-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery viewer"
            autoFocus
            className="flex size-10 items-center justify-center rounded-full border border-cream/20 bg-cocoa/75 text-cream backdrop-blur-md transition-colors hover:border-caramel hover:text-caramel"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Split Cinema Dossier */}
      <motion.div
        key={current.id}
        initial={reduced ? false : { scale: 0.96, opacity: 0.3 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="luxury-panel relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-cream/15 bg-gradient-to-br from-chocolate/90 via-cocoa to-[#0c0503] lg:grid-cols-12"
      >
        <div className="relative aspect-[4/3] max-h-[62svh] overflow-hidden bg-cocoa/80 lg:col-span-8 lg:aspect-auto lg:h-[62svh]">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            sizes="(min-width: 1024px) 66vw, 95vw"
            className={cn('transition-all duration-300', containFit ? 'object-contain p-3' : 'object-cover')}
          />
          {autoPlay && !reduced && photos.length > 1 && (
            <motion.span
              key={`lb-prog-${current.id}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 4.5, ease: 'linear' }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-caramel to-cream"
            />
          )}

          {/* Side Nav Overlay Buttons */}
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous photo"
            className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-cocoa/75 text-cream backdrop-blur-md transition-colors hover:border-caramel hover:text-caramel sm:size-11"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next photo"
            className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-cocoa/75 text-cream backdrop-blur-md transition-colors hover:border-caramel hover:text-caramel sm:size-11"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col justify-between gap-4 p-5 sm:p-7 lg:col-span-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-caramel/30 bg-caramel/10 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-caramel uppercase">
                {current.badge}
              </span>
              <VegBadge label="100% Eggless" />
            </div>

            <div>
              <h3 className="font-serif text-2xl leading-tight text-cream sm:text-3xl">{current.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-cream/75 sm:text-sm">{current.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {current.notes.map((n) => (
                <span key={n} className="rounded-full border border-cream/12 bg-cocoa/60 px-2.5 py-1 text-[11px] text-cream/85">
                  {n}
                </span>
              ))}
            </div>

            {current.profile && (
              <div className="hidden rounded-2xl border border-cream/10 bg-cocoa/55 p-3.5 sm:block">
                <SensoryBars profile={current.profile} />
              </div>
            )}

            {current.serving && (
              <p className="text-[11px] leading-relaxed text-caramel/85">
                <span className="text-cream/45 uppercase">Serving &middot; </span>
                {current.serving}
              </p>
            )}
          </div>

          <Link
            href={current.group === 'cookies' ? '/cookies' : '/brownies'}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-caramel/40 bg-caramel/15 px-4 py-2.5 text-xs font-semibold tracking-wider text-caramel uppercase transition-colors hover:bg-caramel hover:text-cocoa"
          >
            <span>Explore {current.group} Collection</span>
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>

      {/* Bottom Filmstrip Thumbnails */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-w-4xl items-center gap-2 overflow-x-auto rounded-2xl border border-cream/12 bg-chocolate/75 p-2 backdrop-blur-md"
        aria-label="Photo filmstrip"
      >
        {photos.map((thumb, idx) => (
          <button
            key={thumb.id}
            type="button"
            onClick={() => onSelectIndex(idx)}
            aria-label={`View ${thumb.title}`}
            className={cn(
              'relative size-11 shrink-0 overflow-hidden rounded-xl border transition-all sm:size-13',
              idx === openIndex ? 'scale-105 border-caramel ring-2 ring-caramel/40' : 'border-cream/15 opacity-55 hover:opacity-100',
            )}
          >
            <Image src={thumb.src} alt="" fill sizes="56px" className="object-cover" />
          </button>
        ))}
      </div>
    </motion.div>
  )
}
