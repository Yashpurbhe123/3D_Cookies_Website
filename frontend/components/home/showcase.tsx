import Image from 'next/image'
import { ProductStage } from '@/components/three/product-stage'
import { CtaLink, Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { brownies, cookies } from '@/lib/products'

export function Showcase() {
  return (
    <section className="relative bg-cocoa py-20 sm:py-28 lg:py-36" aria-labelledby="showcase-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="mb-14 flex flex-col items-center gap-4 text-center sm:mb-20 lg:mb-28">
          <Eyebrow>Our two eggless obsessions</Eyebrow>
          <SplitHeading
            text="Made to Melt Your Heart."
            italicWords={['Melt']}
            className="text-4xl text-cream sm:text-5xl md:text-6xl lg:text-7xl"
          />
          <p className="max-w-lg text-sm text-cream/65 sm:text-base">
            Explore our signature pure-vegetarian creations in real-time 3D—spin every ridge, crackle crust, and molten pool.
          </p>
        </div>

        <article className="grid items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">
          <ProductStage product={cookies[0]} glow="caramel" className="lg:col-span-7" />
          <Reveal className="flex flex-col gap-5 sm:gap-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-cream/10 pb-3">
              <span className="text-xs font-medium tracking-[0.25em] text-caramel uppercase">
                01 &mdash; Eggless Cookies
              </span>
              <span className="font-serif text-sm text-cream/45 italic">Pure Veg</span>
            </div>
            <h3 className="font-serif text-3xl text-cream sm:text-4xl lg:text-5xl">Golden edges, soft hearts.</h3>
            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              100% eggless brown-butter doughs rested slowly for depth, baked thick so the edges caramelise crisp while
              the centres stay gooey and studded with pools of dark chocolate.
            </p>
            <div className="flex flex-wrap gap-2">
              {cookies[0].notes.map((n) => (
                <span key={n} className="rounded-full border border-cream/12 bg-chocolate/60 px-3.5 py-1 text-xs text-cream/80">
                  {n}
                </span>
              ))}
            </div>
            <div className="luxury-panel group relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream/12 sm:aspect-[4/3]">
              <Image
                src="/images/cookie-stack.png"
                alt="A stack of eggless chocolate chip cookies with melted chocolate stretching from the top"
                fill
                loading="eager"
                sizes="(min-width: 1024px) 35vw, 92vw"
                className="object-cover transition-transform duration-[1.4s] group-hover:scale-105"
              />
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-cream/15 bg-cocoa/75 px-3 py-1 text-[10px] tracking-[0.16em] text-cream/85 uppercase backdrop-blur-md">
                Baked Fresh &bull; 100% Eggless
              </span>
            </div>
            <CtaLink href="/cookies" className="self-start">Explore Cookies</CtaLink>
          </Reveal>
        </article>

        <div className="hairline-gold my-16 sm:my-24 lg:my-32" aria-hidden="true" />

        <article className="grid items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="order-2 flex flex-col gap-5 sm:gap-6 lg:order-1 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-cream/10 pb-3">
              <span className="text-xs font-medium tracking-[0.25em] text-caramel uppercase">
                02 &mdash; Eggless Brownies
              </span>
              <span className="font-serif text-sm text-cream/45 italic">Pure Veg</span>
            </div>
            <h3 className="font-serif text-3xl text-cream sm:text-4xl lg:text-5xl">Deep, dense, glossy.</h3>
            <p className="text-sm leading-relaxed text-cream/70 sm:text-base">
              Belgian-style dark chocolate and cultured butter whisked into a pure vegetarian crackle-topped batter,
              pulled from the oven at the exact moment the middle turns to velvet fudge.
            </p>
            <div className="flex flex-wrap gap-2">
              {brownies[1].notes.map((n) => (
                <span key={n} className="rounded-full border border-cream/12 bg-chocolate/60 px-3.5 py-1 text-xs text-cream/80">
                  {n}
                </span>
              ))}
            </div>
            <div className="luxury-panel group relative aspect-[16/10] overflow-hidden rounded-2xl border border-cream/12 sm:aspect-[4/3]">
              <Image
                src="/images/brownie-cross-section.png"
                alt="Cross-section of a dense, fudgy eggless brownie showing its chocolate interior"
                fill
                sizes="(min-width: 1024px) 35vw, 92vw"
                className="object-cover transition-transform duration-[1.4s] group-hover:scale-105"
              />
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-cream/15 bg-cocoa/75 px-3 py-1 text-[10px] tracking-[0.16em] text-cream/85 uppercase backdrop-blur-md">
                Velvet Fudge &bull; Zero Eggs
              </span>
            </div>
            <CtaLink href="/brownies" className="self-start">Explore Brownies</CtaLink>
          </Reveal>
          <ProductStage product={brownies[1]} glow="espresso" className="order-1 lg:order-2 lg:col-span-7" />
        </article>
      </div>
    </section>
  )
}
