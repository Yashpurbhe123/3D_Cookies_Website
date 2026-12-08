import Image from 'next/image'
import { CtaLink, Eyebrow, SplitHeading } from './motion'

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
    <section className="relative isolate overflow-hidden py-24 sm:py-32 lg:py-44" aria-label="Call to action">
      <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cocoa/78" />
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:gap-8 sm:px-6">
        <Eyebrow>SWEET BITE</Eyebrow>
        <SplitHeading
          text={title}
          italicWords={highlight}
          className="text-4xl leading-[1.02] text-cream sm:text-5xl md:text-6xl lg:text-7xl"
        />
        <CtaLink href={cta.href}>{cta.label}</CtaLink>
      </div>
    </section>
  )
}
