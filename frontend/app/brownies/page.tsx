import type { Metadata } from 'next'
import { CollectionHero } from '@/components/collection/collection-hero'
import { ProductExplorer } from '@/components/collection/product-explorer'
import { ProcessStory } from '@/components/collection/process-story'
import { CollectionGrid, IntroSection, PhotoGallery, QualitySection } from '@/components/collection/sections'
import { FinalCta } from '@/components/site/final-cta'
import { Marquee } from '@/components/site/marquee'
import { brownies } from '@/lib/products'

export const metadata: Metadata = {
  title: '100% Eggless Brownies',
  description: '100% eggless, pure vegetarian The Kukki Atlas brownies: dense, fudgy, glossy and made with deep dark chocolate.',
}

export default function BrowniesPage() {
  return (
    <>
      <CollectionHero
        kind="brownie"
        eyebrow="100% Eggless • The Brownie Collection"
        title="Dense. Fudgy. Unforgettable."
        highlight={['Unforgettable.']}
        intro="100% eggless, crackle-topped, chocolate-heavy brownies pulled from the oven at the exact moment the centre turns to pure velvet fudge."
      />
      <Marquee items={['100% Eggless', 'Pure Veg', 'Dark chocolate', 'Crackle top', 'Fudgy centre', 'Molten heart']} />
      <IntroSection
        eyebrow="Eggless chocolate, deeper"
        title="Made for serious chocolate lovers."
        highlight={['serious']}
        body={[
          'Our 100% eggless brownies start with more dark chocolate than seems reasonable, melted gently with cultured butter and whisked with condensed cream and sugar until glossy.',
          'That slow emulsion builds our signature paper-thin crackle top without a single egg, while a short bake keeps the heart intensely fudgy.',
        ]}
        image="/images/brownie-cross-section.png"
        imageAlt="Cross-section of a dense, fudgy eggless brownie"
      />
      <ProductExplorer products={brownies} title="Each brownie, in detail." highlight={['detail.']} />
      <CollectionGrid products={brownies} title="Five eggless shades of chocolate." highlight={['chocolate.']} />
      <QualitySection
        title="Chocolate first, 100% eggless always."
        highlight={['always.']}
        image="/images/chocolate-pour.png"
        imageAlt="Melted dark chocolate pouring in a glossy stream"
        items={[
          { title: '100% Eggless & Pure Veg', body: 'Slow-whisked condensed cream and butter create natural lift and velvet density with zero eggs.' },
          { title: 'Dark chocolate', body: 'The backbone of every batter, melted slowly for deep shine.' },
          { title: 'Whisked batter', body: 'Silky sugar emulsion builds the signature crackle top.' },
          { title: 'Short bake', body: 'Pulled early so the centre stays dense, rich, and fudgy.' },
        ]}
      />
      <ProcessStory
        title="The making of an eggless brownie."
        highlight={['brownie.']}
        steps={[
          { title: 'Melt the chocolate', body: 'Dark chocolate and cultured butter melt together into a smooth, glossy base.', image: '/images/chocolate-pour.png', alt: 'Melted chocolate pouring' },
          { title: 'Whisk for crackle', body: 'Condensed milk and raw sugar are whisked until silky—the eggless secret to that shiny top.', image: '/images/ingredients.png', alt: 'Pure vegetarian baking ingredients' },
          { title: 'Bake with care', body: 'A short, watchful bake leaves the centre just set and deeply fudgy.', image: '/images/classic-fudge-brownie.png', alt: 'A classic fudge brownie' },
          { title: 'Cut and reveal', body: 'Cooled, then cut into thick squares to show the dense interior.', image: '/images/brownie-cross-section.png', alt: 'Inside of a brownie' },
        ]}
      />
      <PhotoGallery
        title="Glossy, rich, irresistible."
        highlight={['irresistible.']}
        photos={[
          { src: '/images/belgian-chocolate-brownie.png', alt: 'Belgian chocolate brownie with a molten centre' },
          { src: '/images/triple-chocolate-brownie.png', alt: 'Triple chocolate brownie with ganache' },
          { src: '/images/walnut-brownie.png', alt: 'Walnut brownie' },
          { src: '/images/red-velvet-brownie.png', alt: 'Red velvet brownie with cream cheese swirl' },
          { src: '/images/brownie-cross-section.png', alt: 'Dense brownie cross-section' },
        ]}
      />
      <FinalCta title="One square is never enough." highlight={['enough.']} cta={{ label: 'Explore Cookies', href: '/cookies' }} image="/images/brownie-cross-section.png" />
    </>
  )
}
