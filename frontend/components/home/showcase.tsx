import Image from 'next/image'
import { LazyProductScene } from '@/components/three/lazy'
import { CtaLink, Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { brownies, cookies } from '@/lib/products'

export function Showcase() {
  return (
    <section className="relative bg-cocoa py-20 sm:py-28 lg:py-36" aria-labelledby="showcase-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="mb-14 flex flex-col items-center gap-4 text-center sm:mb-20 lg:mb-28">
          <Eyebrow>Our two obsessions</Eyebrow>
          <SplitHeading
            text="Made to Melt Your Heart."
            italicWords={['Melt']}
            className="text-4xl text-cream sm:text-5xl md:text-6xl lg:text-7xl"
          />
        </div>

        <article className="grid items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream/10 bg-gradient-to-b from-chocolate/80 via-cocoa/95 to-cocoa shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:aspect-square lg:col-span-7">
            <div aria-hidden="true" className="pointer-events-none absolute inset-[10%] rounded-full bg-caramel/15 blur-3xl" />
            <LazyProductScene product={cookies[0]} className="h-full w-full" />
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-cream/10 bg-cocoa/75 px-3.5 py-1.5 text-[11px] whitespace-nowrap text-cream/70 backdrop-blur-md">
              Drag to orbit &middot; Tap cookie to break
            </span>
          </div>
          <Reveal className="flex flex-col gap-5 sm:gap-6 lg:col-span-5">
            <span className="text-xs font-medium tracking-[0.25em] text-caramel/80 uppercase">
              01 &mdash; Cookies
            </span>
            <h3 className="font-serif text-3xl text-cream sm:text-4xl lg:text-5xl">Golden edges, soft hearts.</h3>
            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              Brown-butter doughs rested slowly for depth, baked thick so the edges crisp while the centres stay gooey
              and studded with pools of dark chocolate.
            </p>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream/10 sm:aspect-[4/3]">
              <Image
                src="/images/cookie-stack.png"
                alt="A stack of cookies with melted chocolate stretching from the top"
                fill
                loading="eager"
                sizes="(min-width: 1024px) 35vw, 92vw"
                className="object-cover transition-transform duration-[1.4s] hover:scale-105"
              />
            </div>
            <CtaLink href="/cookies" className="self-start">Explore Cookies</CtaLink>
          </Reveal>
        </article>

        <article className="mt-20 grid items-center gap-8 sm:mt-28 md:gap-10 lg:mt-36 lg:grid-cols-12 lg:gap-12">
          <Reveal className="order-2 flex flex-col gap-5 sm:gap-6 lg:order-1 lg:col-span-5">
            <span className="text-xs font-medium tracking-[0.25em] text-caramel/80 uppercase">
              02 &mdash; Brownies
            </span>
            <h3 className="font-serif text-3xl text-cream sm:text-4xl lg:text-5xl">Deep, dense, glossy.</h3>
            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              Melted dark chocolate and butter whisked into a crackle-topped batter, pulled from the oven at the exact
              moment the middle turns to fudge.
            </p>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream/10 sm:aspect-[4/3]">
              <Image
                src="/images/brownie-cross-section.png"
                alt="Cross-section of a fudgy brownie showing its dense chocolate interior"
                fill
                sizes="(min-width: 1024px) 35vw, 92vw"
                className="object-cover transition-transform duration-[1.4s] hover:scale-105"
              />
            </div>
            <CtaLink href="/brownies" className="self-start">Explore Brownies</CtaLink>
          </Reveal>
          <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-[2rem] border border-cream/10 bg-gradient-to-b from-chocolate/80 via-cocoa/95 to-cocoa shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:aspect-square lg:order-2 lg:col-span-7">
            <div aria-hidden="true" className="pointer-events-none absolute inset-[10%] rounded-full bg-espresso/60 blur-3xl" />
            <LazyProductScene product={brownies[1]} className="h-full w-full" />
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-cream/10 bg-cocoa/75 px-3.5 py-1.5 text-[11px] whitespace-nowrap text-cream/70 backdrop-blur-md">
              Drag to orbit &middot; Tap brownie to split
            </span>
          </div>
        </article>
      </div>
    </section>
  )
}
