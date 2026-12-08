import { Eyebrow, Reveal, SplitHeading } from '@/components/site/motion'

const metrics = [
  {
    value: '100%',
    label: 'Eggless & Pure Veg',
    detail: 'Zero eggs, zero gelatin — crafted exclusively in a dedicated pure vegetarian kitchen.',
  },
  {
    value: '10',
    label: 'Signature Recipes',
    detail: 'Five thick-baked cookies and five fudgy brownie cuts perfected batch by batch.',
  },
  {
    value: '24hr',
    label: 'Slow Dough Rest',
    detail: 'Cold-rested doughs deepen butterscotch complexity before ever meeting the oven deck.',
  },
  {
    value: 'Small',
    label: 'Batch Oven Craft',
    detail: 'Hand-scooped and pulled at the exact second the edges set golden and centres stay soft.',
  },
] as const

export function CraftMetrics() {
  return (
    <section aria-label="Craftsmanship metrics" className="relative overflow-hidden bg-chocolate py-16 sm:py-24">
      <div aria-hidden="true" className="hairline-gold absolute top-0 right-0 left-0" />
      <div aria-hidden="true" className="hairline-gold absolute right-0 bottom-0 left-0" />

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:gap-12 sm:px-6 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <Eyebrow>By the numbers</Eyebrow>
            <SplitHeading
              text="Measured by patience."
              italicWords={['patience.']}
              className="text-3xl text-cream sm:text-4xl lg:text-5xl"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cream/65">
            Every choice inside our kitchen serves texture, warmth, and an uncompromising 100% eggless standard.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {metrics.map((m, i) => (
            <Reveal
              key={m.label}
              delay={i * 0.08}
              className="luxury-panel flex flex-col justify-between gap-5 rounded-3xl border border-cream/10 bg-cocoa/60 p-6 transition-colors hover:border-caramel/35 sm:p-7"
            >
              <span className="text-[11px] tracking-[0.24em] text-cream/40 uppercase">0{i + 1}</span>
              <div className="flex flex-col gap-2">
                <span className="text-gold-gradient font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
                  {m.value}
                </span>
                <h3 className="font-serif text-lg text-cream sm:text-xl">{m.label}</h3>
                <p className="text-sm leading-relaxed text-cream/65">{m.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
