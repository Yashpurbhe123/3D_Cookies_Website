import type { Metadata } from 'next'
import { CollectionHero } from '@/components/collection/collection-hero'
import { ProductExplorer } from '@/components/collection/product-explorer'
import { ProcessStory } from '@/components/collection/process-story'
import { CollectionGrid, IntroSection, PhotoGallery, QualitySection } from '@/components/collection/sections'
import { FinalCta } from '@/components/site/final-cta'
import { Marquee } from '@/components/site/marquee'
import { brownies } from '@/lib/products'

export const metadata: Metadata = {
  title: 'Brownies',
  description: 'Signature SWEET BITE brownies: dense, fudgy, glossy and made with deep dark chocolate.',
}

export default function BrowniesPage() {
  return (
    <>
      <CollectionHero
        kind="brownie"
        eyebrow="The Brownie Collection"
        title="Dense. Fudgy. Unforgettable."
        highlight={['Unforgettable.']}
        intro="Crackle-topped, chocolate-heavy brownies pulled from the oven at the exact moment the centre turns to fudge."
      />
      <Marquee items={['Dark chocolate', 'Crackle top', 'Fudgy centre', 'Glossy ganache', 'Molten heart']} />
      <IntroSection
        eyebrow="Chocolate, deeper"
        title="Made for serious chocolate lovers."
        highlight={['serious']}
        body={[
          'Our brownies start with more chocolate than seems reasonable, melted gently with butter and whisked with sugar until the batter turns glossy.',
          'That whisking creates the paper-thin crackle top, while a short, careful bake keeps the inside dense and fudgy.',
        ]}
        image="/images/brownie-cross-section.png"
        imageAlt="Cross-section of a dense, fudgy brownie"
      />
      <ProductExplorer products={brownies} title="Each brownie, in detail." highlight={['detail.']} />
      <CollectionGrid products={brownies} title="Five shades of chocolate." highlight={['chocolate.']} />
      <QualitySection
        title="Chocolate first, always."
        highlight={['always.']}
        image="/images/chocolate-pour.png"
        imageAlt="Melted dark chocolate pouring in a glossy stream"
        items={[
          { title: 'Dark chocolate', body: 'The backbone of every batter, melted slowly for shine.' },
          { title: 'Cocoa depth', body: 'Rich cocoa adds a second layer of chocolate flavour.' },
          { title: 'Whisked batter', body: 'Long whisking builds the signature crackle top.' },
          { title: 'Short bake', body: 'Pulled early so the centre stays dense and fudgy.' },
        ]}
      />
      <ProcessStory
        title="The making of a brownie."
        highlight={['brownie.']}
        steps={[
          { title: 'Melt the chocolate', body: 'Dark chocolate and butter melt together into a smooth, glossy base.', image: '/images/chocolate-pour.png', alt: 'Melted chocolate pouring' },
          { title: 'Whisk for crackle', body: 'Eggs and sugar are whisked until pale, the secret to that shiny top.', image: '/images/ingredients.png', alt: 'Baking ingredients' },
          { title: 'Bake with care', body: 'A short, watchful bake leaves the centre just set and fudgy.', image: '/images/classic-fudge-brownie.png', alt: 'A classic fudge brownie' },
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
