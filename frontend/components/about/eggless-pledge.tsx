'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { CtaLink, Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'
import { VegBadge } from '@/components/site/veg-badge'
import { cn } from '@/lib/utils'

const faqs = [
  {
    question: 'How do you achieve shiny crackle tops and fudgy centres without eggs?',
    answer:
      'Eggs are only one way to bind structure. We whisk warm melted chocolate with cultured butter, whipped cream-style dairy emulsions, and slow-dissolved caster sugar before resting our cookie doughs for 24 hours — yielding a paper-thin shiny crust and molten chew every single bake.',
  },
  {
    question: 'Is your entire kitchen strictly 100% eggless and pure vegetarian?',
    answer:
      'Yes, without exception. No eggs enter our mixing bowls, benches, or baking trays. Every glaze, caramel drizzle, white chocolate chunk, and garnish is verified 100% pure vegetarian.',
  },
  {
    question: 'What is the best way to warm Sweet Bite cookies and brownies at home?',
    answer:
      'For that fresh-from-the-oven cocoa pool, microwave a cookie or brownie for 10 to 15 seconds, or warm it in a preheated oven at 160°C for 3 minutes. Wait 60 seconds before biting so the chocolate settles into a satin ribbon.',
  },
  {
    question: 'How long do boxes stay fresh, and can we book hampers for events?',
    answer:
      'Stored in an airtight tin at cool room temperature, our cookies stay soft for up to 5 days and brownies stay fudgy for 7 days (or up to 10 days chilled). Bespoke boxes of 4, 8, or 12 and event hampers can be tailored through our Order & Contact page.',
  },
] as const

export function EgglessPledge() {
  const [openIndex, setOpenIndex] = useState<number>(0)

  return (
    <section className="bg-chocolate py-20 sm:py-28 lg:py-36" aria-label="Eggless kitchen standards and FAQ">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-14 md:px-8">
        <div className="flex flex-col gap-6 md:col-span-5">
          <div className="md:sticky md:top-28 flex flex-col gap-5">
            <VegBadge label="100% Pure Veg Kitchen" className="self-start" />
            <Eyebrow>Kitchen standards</Eyebrow>
            <SplitHeading
              text="Common questions, answered warmly."
              italicWords={['warmly.']}
              className="text-3xl text-cream sm:text-4xl lg:text-5xl"
            />
            <p className="max-w-md text-sm leading-relaxed text-cream/70 sm:text-base">
              Everything you might wonder about our eggless recipes, reheating rituals, and bespoke gift boxes.
            </p>
            <div className="pt-2">
              <CtaLink href="/contact">Request a Bespoke Box</CtaLink>
            </div>
          </div>
        </div>

        <Reveal className="flex flex-col gap-3 md:col-span-7">
          {faqs.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={item.question}
                className={cn(
                  'luxury-panel overflow-hidden rounded-3xl border transition-colors duration-300',
                  isOpen ? 'border-caramel/45 bg-cocoa/85' : 'border-cream/10 bg-cocoa/45 hover:border-cream/25',
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left sm:px-7 sm:py-6"
                >
                  <span className="font-serif text-lg text-cream sm:text-xl">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                      isOpen
                        ? 'rotate-45 border-caramel bg-caramel text-cocoa'
                        : 'border-cream/20 text-cream/70',
                    )}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-cream/10 px-6 pt-4 pb-6 text-sm leading-relaxed text-cream/75 sm:px-7 sm:text-base">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
