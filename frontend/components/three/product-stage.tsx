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
        'relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream/12 bg-gradient-to-b from-chocolate/85 via-cocoa/95 to-cocoa shadow-[0_28px_80px_rgba(0,0,0,0.5)] sm:aspect-square',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[12%] rounded-full blur-3xl',
          glow === 'caramel' ? 'bg-caramel/18' : 'bg-espresso/75',
        )}
      />

      <LazyProductScene product={product} open={open} onToggle={setOpen} className="h-full w-full" />

      {/* Top studio header bar */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-cream/12 bg-cocoa/75 px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] text-cream/85 uppercase backdrop-blur-md">
          <VegMark className="size-3.5" />
          <span>100% Eggless &middot; 3D</span>
        </span>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            'pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-300 backdrop-blur-md',
            open
              ? 'border-caramel bg-caramel text-cocoa shadow-[0_4px_16px_rgba(198,139,82,0.4)]'
              : 'border-cream/18 bg-cocoa/75 text-cream hover:border-caramel hover:bg-caramel/20',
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

      {/* Bottom interaction hint */}
      <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-cream/10 bg-cocoa/75 px-3.5 py-1.5 text-[11px] whitespace-nowrap text-cream/70 backdrop-blur-md">
        Drag to rotate &middot; Tap model to {product.category === 'cookie' ? 'break' : 'split'}
      </p>
    </div>
  )
}
