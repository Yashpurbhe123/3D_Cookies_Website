'use client'

import { useEffect, useState } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import { LazyProductScene } from './lazy'
import { VegMark } from '@/components/site/veg-badge'
import type { Product } from '@/lib/products'
import { cn } from '@/lib/utils'

export function ProductStage({
  product,
  glow = 'caramel',
  className,
}: {
  product: Product
  glow?: 'caramel' | 'espresso'
  className?: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [product.slug])

  const verb = product.category === 'cookie' ? (open ? 'Rejoin' : 'Break Cookie') : open ? 'Close' : 'Split Brownie'

  return (
    <div
      className={cn(
        'luxury-panel relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream/12 bg-gradient-to-b from-chocolate/90 via-cocoa/95 to-cocoa sm:aspect-square',
        className,
      )}
    >
      {/* Overhead studio spotlight cone + warm center aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_14%,rgba(209,148,87,0.18),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[14%] rounded-full blur-3xl',
          glow === 'caramel' ? 'bg-caramel/20' : 'bg-espresso/80',
        )}
      />

      {/* Architectural corner reticles */}
      <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-4 rounded-tl-lg border-t border-l border-caramel/30" />
      <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 size-4 rounded-tr-lg border-t border-r border-caramel/30" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 size-4 rounded-bl-lg border-b border-l border-caramel/30" />
      <span aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 size-4 rounded-br-lg border-r border-b border-caramel/30" />

      <LazyProductScene product={product} open={open} onToggle={setOpen} className="h-full w-full" />

      {/* Top studio header bar */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cocoa/80 px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] text-cream/90 uppercase shadow-lg backdrop-blur-xl">
          <VegMark className="size-3.5" />
          <span>100% Eggless &middot; 3D</span>
        </span>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            'pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide shadow-lg backdrop-blur-xl transition-all duration-300',
            open
              ? 'border-caramel bg-caramel text-cocoa shadow-[0_6px_24px_rgba(209,148,87,0.45)]'
              : 'border-caramel/35 bg-cocoa/80 text-cream hover:border-caramel hover:bg-caramel/20',
          )}
        >
          {open ? (
            <RotateCcw className="size-3.5" aria-hidden="true" />
          ) : (
            <Sparkles className="size-3.5 text-caramel" aria-hidden="true" />
          )}
          <span>{verb}</span>
        </button>
      </div>

      {/* Bottom interaction control bar */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-cream/12 bg-cocoa/80 px-4 py-1.5 text-[11px] whitespace-nowrap text-cream/75 shadow-lg backdrop-blur-xl">
        <span>360&deg; Drag</span>
        <span aria-hidden="true" className="size-1 rounded-full bg-caramel/75" />
        <span>Tap model to {product.category === 'cookie' ? 'break' : 'split'}</span>
      </div>
    </div>
  )
}
