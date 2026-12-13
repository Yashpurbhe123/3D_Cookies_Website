import Image from 'next/image'
import { CtaLink, Eyebrow, SplitHeading } from './motion'
import { VegBadge } from './veg-badge'

export function FinalCta({
  title = 'Life Is Better With A Little Sweetness.',
  highlight = ['Sweetness'],
  cta = { label: 'Explore Our World', href: '/gallery' },
  image = '/images/chocolate-pour.png',
}: {
  title?: string
  highlight?: string[]
  cta?: { label: string; href: string }
  image?: string
}) {
  return (
    <section className="relative isolate overflow-hidden py-20 sm:py-28 lg:py-36" aria-label="Call to action">
      <Image src={image} alt="" fill sizes="100vw" className="-z-20 scale-105 object-cover" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-cocoa via-cocoa/75 to-cocoa"
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="luxury-panel flex flex-col items-center gap-6 rounded-[2.25rem] border border-caramel/20 bg-cocoa/65 px-6 py-12 text-center backdrop-blur-xl sm:gap-8 sm:px-12 sm:py-16">
          <VegBadge label="100% Eggless • Pure Veg" />
          <Eyebrow>The Kukki Atlas</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="text-3xl leading-[1.02] text-cream sm:text-5xl md:text-6xl lg:text-7xl"
          />
          <CtaLink href={cta.href}>{cta.label}</CtaLink>
        </div>
      </div>
    </section>
  )
}
