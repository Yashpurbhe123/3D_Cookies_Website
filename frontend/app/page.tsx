import { Hero } from '@/components/home/hero'
import { Showcase } from '@/components/home/showcase'
import { Signature } from '@/components/home/signature'
import { Values } from '@/components/home/values'
import { Featured } from '@/components/home/featured'
import { StoryPreview } from '@/components/home/story-preview'
import { FinalCta } from '@/components/site/final-cta'
import { Marquee } from '@/components/site/marquee'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee
        items={[
          '100% Eggless',
          'Pure Veg Bakery',
          'Brown butter',
          'Molten centres',
          'Belgian chocolate',
          'Small batches',
        ]}
      />
      <Showcase />
      <Signature />
      <Values />
      <Featured />
      <StoryPreview />
      <FinalCta />
    </>
  )
}
