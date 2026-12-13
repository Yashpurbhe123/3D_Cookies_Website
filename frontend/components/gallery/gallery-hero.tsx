'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDownRight, ChevronLeft, ChevronRight, Expand, Play, Sparkles } from 'lucide-react'
import { Eyebrow, SplitHeading } from '@/components/site/motion'
import { VegBadge } from '@/components/site/veg-badge'
import { cn } from '@/lib/utils'
import { GALLERY_PHOTOS, type GalleryPhoto } from './gallery-data'

const HERO_DECK_IDS = ['chocolate-pour', 'cookie-stack', 'brownie-cross-section', 'brownie-belgian-chocolate', 'cookie-classic-chocolate-chip']
const HERO_DECK: GalleryPhoto[] = HERO_DECK_IDS.map((id) => GALLERY_PHOTOS.find((p) => p.id === id) ?? GALLERY_PHOTOS[0])

export function GalleryHero({
  onOpenPhoto,
  onStartSlideshow,
  onJumpToGrid,
}: {
  onOpenPhoto: (photoId: string) => void
  onStartSlideshow: () => void
  onJumpToGrid: () => void
}) {
  const reduced = useReducedMotion()
  const [activeDeck, setActiveDeck] = useState(0)
  const [deckPaused, setDeckPaused] = useState(false)
  const tiltRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduced || deckPaused) return
    const timer = window.setInterval(() => {
      setActiveDeck((i) => (i + 1) % HERO_DECK.length)
    }, 4400)
    return () => window.clearInterval(timer)
  }, [reduced, deckPaused])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse' || !tiltRef.current) return
    const rect = tiltRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    tiltRef.current.style.transform = `perspective(1200px) rotateY(${nx * 10}deg) rotateX(${-ny * 9}deg)`
  }

  const resetTilt = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)'
    }
  }

  const frontPhoto = HERO_DECK[activeDeck]
  const filmStrip = [...GALLERY_PHOTOS.slice(0, 10), ...GALLERY_PHOTOS.slice(0, 10)]

  return (
    <section className="relative isolate overflow-hidden bg-cocoa pt-28 sm:pt-32 lg:pt-36">
      {/* Warm velvet depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_75%_28%,rgba(209,148,87,0.16),transparent_65%),radial-gradient(ellipse_60%_50%_at_18%_65%,rgba(120,56,28,0.22),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-caramel/35 to-transparent"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 sm:gap-12 sm:px-6 sm:pb-16 md:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-20">
        {/* Left: Editorial Narrative & Quick Triggers */}
        <div className="flex flex-col gap-5 sm:gap-6 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <VegBadge label="100% Eggless • Pure Veg" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-caramel/25 bg-chocolate/70 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-caramel uppercase">
              <Sparkles className="size-3" aria-hidden="true" />
              Visual Atelier
            </span>
          </div>

          <Eyebrow>The Kukki Atlas Lookbook</Eyebrow>

          <SplitHeading
            as="h1"
            text="Feast with your eyes first."
            italicWords={['eyes']}
            animateOnMount
            delay={0}
            className="text-4xl leading-[0.95] text-cream sm:text-5xl md:text-6xl xl:text-7xl"
          />

          <p className="max-w-lg text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg">
            Slow-tempered chocolate pours, crispy caramelized edges, and glossy crackle tops — explore every batch fresh out of our stone-deck ovens.
          </p>

          {/* Craft metrics row */}
          <div className="grid max-w-md grid-cols-3 gap-3 border-y border-cream/10 py-4">
            <div>
              <p className="font-serif text-xl text-caramel sm:text-2xl">{GALLERY_PHOTOS.length}</p>
              <p className="text-[11px] tracking-[0.14em] text-cream/55 uppercase">Curated Frames</p>
            </div>
            <div className="border-l border-cream/10 pl-3">
              <p className="font-serif text-xl text-caramel sm:text-2xl">100%</p>
              <p className="text-[11px] tracking-[0.14em] text-cream/55 uppercase">Eggless Veg</p>
            </div>
            <div className="border-l border-cream/10 pl-3">
              <p className="font-serif text-xl text-caramel sm:text-2xl">200&deg;C</p>
              <p className="text-[11px] tracking-[0.14em] text-cream/55 uppercase">Stone Baked</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartSlideshow}
              className="group inline-flex items-center gap-2.5 rounded-full border border-caramel bg-caramel px-6 py-3 text-xs font-bold tracking-[0.12em] text-cocoa uppercase shadow-[0_12px_32px_rgba(209,148,87,0.3)] transition-all duration-300 hover:border-cream hover:bg-cream sm:text-sm"
            >
              <Play className="size-3.5 fill-current transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
              <span>Play Slideshow</span>
            </button>

            <button
              type="button"
              onClick={onJumpToGrid}
              className="group inline-flex items-center gap-2 rounded-full border border-cream/20 bg-chocolate/65 px-5 py-3 text-xs font-semibold tracking-[0.12em] text-cream uppercase backdrop-blur-md transition-all duration-300 hover:border-caramel hover:text-caramel sm:text-sm"
            >
              <span>Explore Lookbook</span>
              <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Interactive 3D Fanned Photo Stack */}
        <div
          className="relative flex flex-col items-center gap-4 lg:col-span-6"
          onMouseEnter={() => setDeckPaused(true)}
          onMouseLeave={() => {
            setDeckPaused(false)
            resetTilt()
          }}
        >
          <div
            ref={tiltRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
            className="relative h-[360px] w-full max-w-[460px] transition-transform duration-300 ease-out sm:h-[430px] lg:h-[460px]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {HERO_DECK.map((card, i) => {
              const offset = (i - activeDeck + HERO_DECK.length) % HERO_DECK.length
              const isFront = offset === 0
              const stackPos = offset <= 2 ? offset : offset - HERO_DECK.length // spread left/right symmetrically
              const rotate = stackPos === 0 ? 0 : stackPos > 0 ? stackPos * 4.5 : stackPos * 4.5
              const translateX = stackPos * 22
              const translateY = Math.abs(stackPos) * 10
              const scale = isFront ? 1 : Math.max(0.84, 1 - Math.abs(stackPos) * 0.06)
              const zIndex = HERO_DECK.length - Math.abs(stackPos)

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  onClick={() => (isFront ? onOpenPhoto(card.id) : setActiveDeck(i))}
                  aria-label={isFront ? `Expand ${card.title}` : `Bring ${card.title} to front`}
                  animate={{
                    x: translateX,
                    y: translateY,
                    scale,
                    rotate,
                    opacity: Math.abs(stackPos) > 2 ? 0.2 : isFront ? 1 : 0.72,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  style={{ zIndex }}
                  className={cn(
                    'luxury-panel group absolute inset-x-4 top-0 bottom-0 overflow-hidden rounded-[2rem] border text-left transition-colors sm:inset-x-8',
                    isFront
                      ? 'border-caramel/45 shadow-[0_32px_90px_rgba(0,0,0,0.65)]'
                      : 'border-cream/15 hover:border-caramel/35',
                  )}
                >
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    preload={i === 0}
                    loading={i < 3 ? 'eager' : undefined}
                    sizes="(min-width: 1024px) 420px, 90vw"
                    className={cn(
                      'object-cover transition-transform duration-[1.4s] ease-out',
                      isFront && 'group-hover:scale-105',
                    )}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/95 via-cocoa/25 to-transparent" />

                  {isFront && (
                    <>
                      <span className="absolute top-4 left-4 rounded-full border border-caramel/35 bg-cocoa/80 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-caramel uppercase backdrop-blur-md">
                        {card.badge}
                      </span>
                      <span className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full border border-cream/20 bg-cocoa/75 text-cream opacity-80 backdrop-blur-md transition-all group-hover:scale-105 group-hover:border-caramel group-hover:text-caramel group-hover:opacity-100">
                        <Expand className="size-4" aria-hidden="true" />
                      </span>
                      <span className="absolute inset-x-0 bottom-0 block p-5 sm:p-6">
                        <span className="block text-[10px] tracking-[0.22em] text-caramel uppercase">{card.group}</span>
                        <span className="mt-1 block font-serif text-xl text-cream sm:text-2xl">{card.title}</span>
                        <span className="mt-1 line-clamp-2 block text-xs text-cream/70 sm:text-sm">{card.subtitle}</span>
                      </span>
                    </>
                  )}
                </motion.button>
              )
            })}
          </div>

          {/* Compact interactive deck controls */}
          <div className="flex items-center gap-3 rounded-full border border-cream/12 bg-chocolate/75 px-3 py-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveDeck((i) => (i - 1 + HERO_DECK.length) % HERO_DECK.length)}
              aria-label="Previous highlight"
              className="flex size-7 items-center justify-center rounded-full text-cream/75 transition-colors hover:bg-caramel/15 hover:text-caramel"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5">
              {HERO_DECK.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveDeck(idx)}
                  aria-label={`Show ${c.title}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    idx === activeDeck ? 'w-6 bg-caramel' : 'w-1.5 bg-cream/25 hover:bg-cream/55',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setActiveDeck((i) => (i + 1) % HERO_DECK.length)}
              aria-label="Next highlight"
              className="flex size-7 items-center justify-center rounded-full text-cream/75 transition-colors hover:bg-caramel/15 hover:text-caramel"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            <span className="border-l border-cream/15 pl-2.5 text-[11px] font-medium text-caramel tabular-nums">
              {String(activeDeck + 1).padStart(2, '0')} / {String(HERO_DECK.length).padStart(2, '0')}
            </span>
          </div>

          <p className="sr-only">Currently highlighted photo: {frontPhoto.title}</p>
        </div>
      </div>

      {/* Live Kinetic Filmstrip Marquee (Pause on hover, click any frame to inspect) */}
      <div className="relative border-y border-caramel/20 bg-gradient-to-r from-cocoa via-chocolate/65 to-cocoa py-3.5 sm:py-4">
        <div className="[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="animate-marquee flex w-max items-center gap-3 hover:[animation-play-state:paused] sm:gap-4">
            {filmStrip.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => onOpenPhoto(item.id)}
                className="group relative flex h-16 w-28 shrink-0 items-center gap-2.5 overflow-hidden rounded-2xl border border-cream/12 bg-cocoa/70 p-1.5 pr-3 text-left transition-all duration-300 hover:border-caramel/50 sm:h-20 sm:w-52"
              >
                <span className="relative aspect-square h-full shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    loading={idx < 8 ? 'eager' : undefined}
                    sizes="80px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="hidden min-w-0 flex-1 flex-col gap-0.5 sm:flex">
                  <span className="text-[9px] tracking-[0.16em] text-caramel uppercase">{item.group}</span>
                  <span className="truncate font-serif text-xs text-cream group-hover:text-caramel">{item.title}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
