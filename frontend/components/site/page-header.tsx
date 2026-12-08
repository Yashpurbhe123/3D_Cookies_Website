import Image from 'next/image'
import { Eyebrow, SplitHeading } from './motion'
import { VegBadge } from './veg-badge'

export function PageHeader({ eyebrow, title, highlight, intro, image }: {
  eyebrow: string; title: string; highlight: string[]; intro: string; image: string
}) {
  return (
    <section className="relative isolate flex min-h-[62svh] items-end overflow-hidden pt-32 pb-14 sm:min-h-[70svh] sm:pb-16 md:min-h-[78svh] md:pt-40 md:pb-20">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 scale-105 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-cocoa via-cocoa/75 to-cocoa/45" />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 sm:gap-6 sm:px-6 md:px-8">
        <VegBadge label="100% Eggless • Pure Veg" />
        <Eyebrow>{eyebrow}</Eyebrow>
        <SplitHeading
          as="h1"
          text={title}
          italicWords={highlight}
          animateOnMount
          delay={0.18}
          className="max-w-4xl text-4xl leading-[0.96] text-cream sm:text-5xl md:text-7xl lg:text-8xl"
        />
        <p className="max-w-lg text-sm leading-relaxed text-pretty text-cream/75 sm:text-base md:text-lg">{intro}</p>
      </div>
    </section>
  )
}
