import type { Metadata } from 'next'
import { CollectionHero } from '@/components/collection/collection-hero'
import { ProductExplorer } from '@/components/collection/product-explorer'
import { ProcessStory } from '@/components/collection/process-story'
import { CollectionGrid, IntroSection, PhotoGallery, QualitySection } from '@/components/collection/sections'
import { FinalCta } from '@/components/site/final-cta'
import { Marquee } from '@/components/site/marquee'
import { cookies } from '@/lib/products'

export const metadata: Metadata = {
  title: 'Cookies',
  description: 'Premium SWEET BITE cookies: crisp golden edges, soft centres and deep chocolate in every bite.',
}

export default function CookiesPage() {
  return (
    <>
      <CollectionHero
        kind="cookie"
        eyebrow="The Cookie Collection"
        title="Golden Edges. Gooey Hearts."
        highlight={['Gooey']}
        intro="Thick-baked, brown-butter cookies with molten chocolate and that perfect contrast between crisp and soft."
      />
      <Marquee items={['Brown butter', 'Crisp edges', 'Soft centres', 'Flaky salt', 'Pools of chocolate']} />
      <IntroSection
        eyebrow="The art of the cookie"
        title="Every cookie tells a warm story."
        highlight={['warm']}
        body={[
          'Our doughs rest slowly so the sugars deepen and the butter turns nutty. Each one is hand-scooped tall, so the outside caramelises while the middle stays tender.',
          'We fold in chopped chocolate rather than uniform chips, which melts into glossy pools and ribbons right through the cookie.',
        ]}
        image="/images/cookie-stack.png"
        imageAlt="A stack of thick chocolate chip cookies with melted chocolate"
      />
      <ProductExplorer products={cookies} title="Meet each cookie up close." highlight={['close']} />
      <CollectionGrid products={cookies} title="Five cookies, five moods." highlight={['moods']} />
      <QualitySection
        title="Simple ingredients, done properly."
        highlight={['properly']}
        image="/images/ingredients.png"
        imageAlt="Butter, eggs, flour, sugar and chocolate laid out on a dark surface"
        items={[
          { title: 'Real butter', body: 'Browned slowly for a deep, toffee-like base note.' },
          { title: 'Dark chocolate', body: 'Hand-chopped so it melts in uneven, glossy pools.' },
          { title: 'Rested dough', body: 'Time lets the flavour develop and the texture improve.' },
          { title: 'Flaky salt', body: 'A final pinch to make the sweetness sing.' },
        ]}
      />
      <ProcessStory
        title="From dough to delight."
        highlight={['delight']}
        steps={[
          { title: 'Brown the butter', body: 'Butter is cooked until it smells of hazelnut and toffee, then cooled before mixing.', image: '/images/ingredients.png', alt: 'Baking ingredients ready for mixing' },
          { title: 'Scoop by hand', body: 'Each ball of dough is shaped tall and studded with extra chocolate on top.', image: '/images/baker-hands.png', alt: "A baker's hands shaping dough" },
          { title: 'Bake to golden', body: 'A hot oven sets the edges while the centre stays soft and slightly underbaked.', image: '/images/oven-tray.png', alt: 'A tray of freshly baked cookies' },
          { title: 'Rest, then enjoy', body: 'A few minutes on the tray and they are ready: crisp, chewy and molten.', image: '/images/classic-chocolate-chip.png', alt: 'A finished chocolate chip cookie on a plate' },
        ]}
      />
      <PhotoGallery
        title="A closer look."
        highlight={['closer']}
        photos={[
          { src: '/images/classic-chocolate-chip.png', alt: 'Classic chocolate chip cookie with sea salt' },
          { src: '/images/double-chocolate-cookie.png', alt: 'Double chocolate cookie' },
          { src: '/images/red-velvet-cookie.png', alt: 'Red velvet cookie with white chocolate' },
          { src: '/images/caramel-crunch-cookie.png', alt: 'Caramel crunch cookie' },
          { src: '/images/oven-tray.png', alt: 'Cookies cooling on an oven tray' },
        ]}
      />
      <FinalCta title="Warm cookies make everything better." highlight={['better.']} cta={{ label: 'Discover Brownies', href: '/brownies' }} image="/images/cookie-stack.png" />
    </>
  )
}
