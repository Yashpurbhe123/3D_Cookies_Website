'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Eyebrow, SplitHeading } from '@/components/site/motion'
import { ProductCard } from '@/components/site/product-card'
import { brownies, cookies } from '@/lib/products'
import { cn } from '@/lib/utils'

const tabs = [
  { id: 'cookies', label: 'Cookies', items: cookies },
  { id: 'brownies', label: 'Brownies', items: brownies },
] as const

export function Featured() {
  const [active, setActive] = useState<(typeof tabs)[number]['id']>('cookies')
  const current = tabs.find((t) => t.id === active)!

  return (
    <section className="relative bg-chocolate py-20 sm:py-28 lg:py-36" aria-labelledby="featured-title">
      <div className="hairline-gold absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-14 sm:px-6 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end md:gap-8">
          <div className="flex flex-col gap-4 sm:gap-5">
            <Eyebrow>The eggless collection</Eyebrow>
            <SplitHeading
              text="Ten ways to fall for chocolate."
              italicWords={['fall']}
              className="max-w-2xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
            />
          </div>
          <div
            role="tablist"
            aria-label="Product category"
            className="luxury-panel flex gap-1 self-start rounded-full border border-cream/15 bg-cocoa/60 p-1.5 backdrop-blur-md md:self-auto"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                id={`tab-${t.id}`}
                aria-selected={active === t.id}
                aria-controls="featured-panel"
                onClick={() => setActive(t.id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors sm:px-6 sm:py-2.5',
                  active === t.id ? 'text-cocoa' : 'text-cream/75 hover:text-cream',
                )}
              >
                {active === t.id && (
                  <motion.span
                    layoutId="featured-tab"
                    className="absolute inset-0 -z-0 rounded-full bg-caramel shadow-[0_4px_16px_rgba(209,148,87,0.4)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{t.label}</span>
                <span
                  className={cn(
                    'relative text-[10px] tabular-nums',
                    active === t.id ? 'text-cocoa/75' : 'text-caramel/80',
                  )}
                >
                  0{t.items.length}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div id="featured-panel" role="tabpanel" aria-labelledby={`tab-${active}`}>
          <div key={active} className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {current.items.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </div>
        </div>
      </div>
      <div className="hairline-gold absolute inset-x-0 bottom-0" aria-hidden="true" />
    </section>
  )
}
