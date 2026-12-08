import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { IntroSection, QualitySection } from '@/components/collection/sections'
import { ProcessStory } from '@/components/collection/process-story'
import { Values } from '@/components/home/values'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'The story behind SWEET BITE: premium cookies and brownies made with patience, real ingredients and love.',
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Sweet Bite"
        title="Baked with patience. Shared with joy."
        highlight={['joy.']}
        intro="We are a small, obsessive bakery devoted to two things: cookies and brownies, made the slow way."
        image="/images/baker-hands.png"
      />
      <IntroSection
        eyebrow="Our beginning"
        title="It started with one perfect cookie."
        highlight={['perfect']}
        body={[
          'SWEET BITE began in a home kitchen, chasing a cookie with crisp edges and a centre that stayed soft for hours. Batch after batch, the recipe got better, and friends kept asking for more.',
          'Brownies followed soon after: dense, fudgy, unapologetically chocolate. Today we still bake in small batches, because that is the only way we know how to get every detail right.',
        ]}
        image="/images/oven-tray.png"
        imageAlt="A tray of freshly baked cookies straight from the oven"
      />
      <Values />
      <ProcessStory
        title="How we work."
        highlight={['work.']}
        steps={[
          { title: 'Choose with care', body: 'We pick ingredients for flavour first: real butter, rich chocolate and proper vanilla.', image: '/images/ingredients.png', alt: 'Baking ingredients' },
          { title: 'Make by hand', body: 'Doughs are scooped and batters poured by hand, in small, attentive batches.', image: '/images/baker-hands.png', alt: 'Hands shaping dough' },
          { title: 'Bake to the moment', body: 'Every tray is watched and pulled at its peak, never a minute too long.', image: '/images/oven-tray.png', alt: 'Tray of baked cookies' },
        ]}
      />
      <QualitySection
        title="What we promise."
        highlight={['promise.']}
        image="/images/cookie-stack.png"
        imageAlt="Stack of chocolate cookies"
        items={[
          { title: 'Freshness', body: 'Baked in small batches, close to when you enjoy them.' },
          { title: 'Honesty', body: 'Real ingredients you would recognise in your own kitchen.' },
          { title: 'Craft', body: 'Recipes refined until texture and flavour feel just right.' },
          { title: 'Warmth', body: 'Every box is packed as if it were going to a friend.' },
        ]}
      />
      <FinalCta title="Come taste the difference." highlight={['difference.']} cta={{ label: 'Get in Touch', href: '/contact' }} />
    </>
  )
}
