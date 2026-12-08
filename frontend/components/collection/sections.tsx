import Image from 'next/image'
import { Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { ProductCard } from '@/components/site/product-card'
import type { Product } from '@/lib/products'

export function IntroSection({ eyebrow, title, highlight, body, image, imageAlt }: {
  eyebrow: string; title: string; highlight: string[]; body: string[]; image: string; imageAlt: string
}) {
  return (
    <section className="bg-cocoa py-20 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-6 md:grid-cols-12 md:px-8">
        <div className="flex flex-col gap-5 sm:gap-6 md:col-span-6">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="text-3xl leading-tight text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
          <Reveal className="flex flex-col gap-4">
            {body.map((p) => (
              <p key={p.slice(0, 20)} className="text-sm leading-relaxed text-cream/70 sm:text-base">{p}</p>
            ))}
          </Reveal>
        </div>
        <Reveal className="md:col-span-5 md:col-start-8" delay={0.15}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-cream/10">
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 40vw, 92vw" className="object-cover" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function CollectionGrid({ products, title, highlight }: { products: Product[]; title: string; highlight: string[] }) {
  return (
    <section className="bg-chocolate py-20 sm:py-28 lg:py-36">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-14 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <Eyebrow>Signature collection</Eyebrow>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="max-w-2xl text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
        </div>
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function QualitySection({ title, highlight, items, image, imageAlt }: {
  title: string; highlight: string[]; items: { title: string; body: string }[]; image: string; imageAlt: string
}) {
  return (
    <section className="relative isolate overflow-hidden bg-cocoa py-20 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-6 md:grid-cols-12 md:px-8">
        <Reveal className="mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
          <div className="relative aspect-square overflow-hidden rounded-full border border-cream/10">
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 40vw, 85vw" className="object-cover" />
          </div>
        </Reveal>
        <div className="flex flex-col justify-center gap-8 sm:gap-10 md:col-span-6 md:col-start-7">
          <div className="flex flex-col gap-4 sm:gap-5">
            <Eyebrow>Ingredients &amp; quality</Eyebrow>
            <SplitHeading text={title} italicWords={highlight} className="text-3xl text-cream sm:text-4xl lg:text-5xl" />
          </div>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 sm:gap-y-8">
            {items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08} className="flex flex-col gap-2 border-t border-cream/15 pt-5">
                <dt className="font-serif text-lg text-caramel sm:text-xl">{item.title}</dt>
                <dd className="text-sm leading-relaxed text-cream/70">{item.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

export function PhotoGallery({ title, highlight, photos }: { title: string; highlight: string[]; photos: { src: string; alt: string }[] }) {
  const spans = ['md:col-span-7 md:row-span-2', 'md:col-span-5', 'md:col-span-5', 'md:col-span-4', 'md:col-span-8']
  return (
    <section className="bg-chocolate py-20 sm:py-28 lg:py-36">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-14 sm:px-6 md:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <Eyebrow>Gallery</Eyebrow>
          <SplitHeading text={title} italicWords={highlight} className="text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl" />
        </div>
        <div className="grid auto-rows-[14rem] grid-cols-1 gap-4 sm:auto-rows-[16rem] md:auto-rows-[18rem] md:grid-cols-12">
          {photos.map((p, i) => (
            <Reveal key={p.src} delay={i * 0.06} className={`group relative overflow-hidden rounded-3xl border border-cream/10 ${spans[i % spans.length]}`}>
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 92vw" className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
