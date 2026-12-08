import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { ProductCard } from '@/components/site/product-card'
import { VegBadge } from '@/components/site/veg-badge'
import type { Product } from '@/lib/products'

export function IntroSection({ eyebrow, title, highlight, body, image, imageAlt }: {
  eyebrow: string; title: string; highlight: string[]; body: string[]; image: string; imageAlt: string
}) {
  return (
    <section className="relative bg-cocoa py-20 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-6 md:grid-cols-12 md:px-8">
        <div className="flex flex-col gap-5 sm:gap-6 md:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <Eyebrow>{eyebrow}</Eyebrow>
            <VegBadge label="100% Eggless Kitchen" />
          </div>
          <SplitHeading
            text={title}
            italicWords={highlight}
            className="text-3xl leading-tight text-cream sm:text-4xl md:text-5xl lg:text-6xl"
          />
          <Reveal className="flex flex-col gap-4 pt-2">
            <div aria-hidden="true" className="hairline-gold mb-2 w-24" />
            {body.map((p) => (
              <p key={p.slice(0, 20)} className="text-sm leading-relaxed text-cream/75 sm:text-base">{p}</p>
            ))}
          </Reveal>
        </div>
        <Reveal className="md:col-span-5 md:col-start-8" delay={0.15}>
          <div className="luxury-panel group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-cream/15">
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes="(min-width: 768px) 40vw, 92vw"
              className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/80 via-transparent to-transparent" />
            <div className="pointer-events-none absolute right-5 bottom-5 left-5 flex items-center justify-between gap-3">
              <span className="rounded-full border border-cream/15 bg-cocoa/75 px-3.5 py-1.5 text-[11px] tracking-[0.18em] text-caramel uppercase backdrop-blur-md">
                Small-Batch Craft
              </span>
              <span className="font-serif text-xs text-cream/75 italic">Zero Eggs &bull; Pure Veg</span>
            </div>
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
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-caramel/5 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-6 md:grid-cols-12 md:px-8">
        <Reveal className="relative mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
          <div aria-hidden="true" className="animate-orbit-slow pointer-events-none absolute -inset-4 rounded-full border border-dashed border-caramel/25" />
          <div className="luxury-panel relative aspect-square overflow-hidden rounded-full border border-cream/15">
            <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 40vw, 85vw" className="object-cover" />
          </div>
        </Reveal>
        <div className="flex flex-col justify-center gap-8 sm:gap-10 md:col-span-6 md:col-start-7">
          <div className="flex flex-col gap-4 sm:gap-5">
            <Eyebrow>Eggless ingredients &amp; quality</Eyebrow>
            <SplitHeading text={title} italicWords={highlight} className="text-3xl text-cream sm:text-4xl lg:text-5xl" />
          </div>
          <dl className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {items.map((item, i) => (
              <Reveal
                key={item.title}
                delay={i * 0.08}
                className="luxury-panel flex flex-col gap-2.5 rounded-2xl border border-cream/10 bg-chocolate/40 p-5 transition-colors hover:border-caramel/35 sm:p-6"
              >
                <span className="text-[11px] tracking-[0.22em] text-caramel/75 uppercase">0{i + 1}</span>
                <dt className="font-serif text-lg text-caramel sm:text-xl">{item.title}</dt>
                <dd className="text-sm leading-relaxed text-cream/75">{item.body}</dd>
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
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4 sm:gap-5">
            <Eyebrow>Gallery</Eyebrow>
            <SplitHeading text={title} italicWords={highlight} className="text-3xl text-cream sm:text-4xl md:text-5xl lg:text-6xl" />
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-cream/85 uppercase transition hover:border-caramel hover:text-caramel"
          >
            Open Full Gallery
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid auto-rows-[14rem] grid-cols-1 gap-4 sm:auto-rows-[16rem] md:auto-rows-[18rem] md:grid-cols-12">
          {photos.map((p, i) => (
            <Reveal key={p.src} delay={i * 0.06} className={`luxury-panel group relative overflow-hidden rounded-3xl border border-cream/12 ${spans[i % spans.length]}`}>
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 92vw" className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <p className="pointer-events-none absolute right-5 bottom-4 left-5 translate-y-2 text-xs leading-snug text-cream/90 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {p.alt}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
