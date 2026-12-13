import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { IntroSection, QualitySection } from '@/components/collection/sections'
import { ProcessStory } from '@/components/collection/process-story'
import { CraftMetrics } from '@/components/about/craft-metrics'
import { EgglessPledge } from '@/components/about/eggless-pledge'
import { Values } from '@/components/home/values'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'The story behind The Kukki Atlas: 100% eggless, pure vegetarian cookies and brownies made with patience, real ingredients and love.',
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="100% Eggless • About The Kukki Atlas"
        title="Baked with patience. Shared with joy."
        highlight={['joy.']}
        intro="We are a 100% eggless, pure vegetarian artisan bakery devoted to two things: cookies and brownies, made the slow way."
        image="/images/baker-hands.png"
      />
      <IntroSection
        eyebrow="Our beginning"
        title="It started with one perfect eggless cookie."
        highlight={['perfect']}
        body={[
          'The Kukki Atlas began in a home kitchen, chasing a 100% eggless cookie with crisp edges and a centre that stayed soft for hours. Batch after batch, the recipe got better, and friends kept asking for more.',
          'Eggless brownies followed soon after: dense, fudgy, unapologetically chocolate. Today our pure vegetarian kitchen still bakes in small batches, because that is the only way we know how to get every detail right.',
        ]}
        image="/images/oven-tray.png"
        imageAlt="A tray of freshly baked eggless cookies straight from the oven"
      />
      <CraftMetrics />
      <Values />
      <ProcessStory
        title="How we work."
        highlight={['work.']}
        steps={[
          { title: '100% Vegetarian Ingredients', body: 'We pick pure veg ingredients for flavour first: cultured butter, rich chocolate, roasted nuts and proper vanilla—zero eggs.', image: '/images/ingredients.png', alt: 'Pure vegetarian baking ingredients' },
          { title: 'Make by hand', body: 'Doughs are scooped and batters poured by hand, in small, attentive batches.', image: '/images/baker-hands.png', alt: 'Hands shaping dough' },
          { title: 'Bake to the moment', body: 'Every tray is watched and pulled at its peak, never a minute too long.', image: '/images/oven-tray.png', alt: 'Tray of baked cookies' },
        ]}
      />
      <EgglessPledge />
      <QualitySection
        title="What we promise."
        highlight={['promise.']}
        image="/images/cookie-stack.png"
        imageAlt="Stack of eggless chocolate cookies"
        items={[
          { title: '100% Eggless & Pure Veg', body: 'Every single cookie and brownie is crafted in a strictly egg-free, vegetarian kitchen.' },
          { title: 'Honesty', body: 'Real cultured butter, cocoa and couverture chocolate with zero shortcuts.' },
          { title: 'Craft', body: 'Recipes refined until crisp edges and molten centres feel effortless.' },
          { title: 'Warmth', body: 'Every box is packed fresh as if it were going to a close friend.' },
        ]}
      />
      <FinalCta title="Come taste the difference." highlight={['difference.']} cta={{ label: 'Get in Touch', href: '/contact' }} />
    </>
  )
}
