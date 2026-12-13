import type { Metadata } from 'next'
import { CollectionHero } from '@/components/collection/collection-hero'
import { ProductExplorer } from '@/components/collection/product-explorer'
import { ProcessStory } from '@/components/collection/process-story'
import { CollectionGrid, IntroSection, PhotoGallery, QualitySection } from '@/components/collection/sections'
import { FinalCta } from '@/components/site/final-cta'
import { Marquee } from '@/components/site/marquee'
import { cookies } from '@/lib/products'

export const metadata: Metadata = {
  title: '100% Eggless Cookies',
  description: '100% eggless, pure vegetarian The Kukki Atlas cookies: crisp golden edges, soft centres and deep chocolate in every bite.',
}

export default function CookiesPage() {
  return (
    <>
      <CollectionHero
        kind="cookie"
        eyebrow="100% Eggless • The Cookie Collection"
        title="Golden Edges. Gooey Hearts."
        highlight={['Gooey']}
        intro="100% eggless, pure vegetarian brown-butter cookies baked thick with molten chocolate and an unforgettable contrast between crisp and soft."
      />
      <Marquee items={['100% Eggless', 'Pure Veg', 'Brown butter', 'Crisp edges', 'Soft centres', 'Pools of chocolate']} />
      <IntroSection
        eyebrow="The art of the eggless cookie"
        title="Every cookie tells a warm story."
        highlight={['warm']}
        body={[
          'Our 100% eggless, pure vegetarian doughs rest slowly so the sugars deepen and cultured butter turns nutty. Each one is hand-scooped tall, so the outside caramelises while the middle stays lush and tender.',
          'We fold in hand-chopped chocolate rather than uniform chips, melting into glossy pools and ribbons right through the cookie.',
        ]}
        image="/images/cookie-stack.png"
        imageAlt="A stack of thick eggless chocolate chip cookies with melted chocolate"
      />
      <ProductExplorer products={cookies} title="Meet each cookie up close." highlight={['close']} />
      <CollectionGrid products={cookies} title="Five eggless cookies, five moods." highlight={['moods']} />
      <QualitySection
        title="Simple vegetarian ingredients, done properly."
        highlight={['properly']}
        image="/images/ingredients.png"
        imageAlt="Cultured butter, roasted nuts, flour, brown sugar, cocoa, vanilla and dark chocolate laid out on dark wood"
        items={[
          { title: '100% Eggless & Pure Veg', body: 'Crafted cleanly in an all-vegetarian kitchen with zero eggs—never compromising on chew or richness.' },
          { title: 'Real cultured butter', body: 'Browned slowly for a deep, toasted toffee base note.' },
          { title: 'Dark chocolate', body: 'Hand-chopped so it melts in uneven, glossy pools.' },
          { title: 'Flaky sea salt', body: 'A final pinch to lift the caramelised sweetness.' },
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
