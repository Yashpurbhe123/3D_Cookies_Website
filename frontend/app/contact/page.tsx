import type { Metadata } from 'next'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { PageHeader } from '@/components/site/page-header'
import { ContactForm } from '@/components/contact/contact-form'
import { CopyButton } from '@/components/contact/copy-button'
import { Eyebrow, Reveal } from '@/components/site/motion'
import { VegBadge } from '@/components/site/veg-badge'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Order & Contact',
  description: 'Compose a 100% eggless pure veg custom box, book gifting hampers, or reach the SWEET BITE bakery.',
}

export default function ContactPage() {
  const details = [
    { icon: Mail, label: 'Email', value: site.contact.email, href: `mailto:${site.contact.email}`, copy: true },
    { icon: Phone, label: 'Phone', value: site.contact.phone, href: `tel:${site.contact.phone.replace(/\s/g, '')}`, copy: true },
    { icon: MapPin, label: 'Visit Kitchen', value: site.contact.address, copy: false },
  ]
  return (
    <>
      <PageHeader
        eyebrow="100% Eggless • Order & Contact"
        title="Let's bake something memorable."
        highlight={['memorable.']}
        intro="Build a custom assortment of our eggless cookies and brownies, inquire for gifting & celebrations, or send us a question."
        image="/images/cookie-stack.png"
      />
      <section className="bg-cocoa py-16 sm:py-24 lg:py-32" aria-label="Contact details and form">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-14 md:px-8">
          <div className="flex flex-col gap-8 md:col-span-5">
            <div className="flex flex-col gap-3">
              <Eyebrow>Reach the bakery</Eyebrow>
              <VegBadge label="100% Eggless • Pure Veg Kitchen" className="self-start" />
            </div>
            <ul className="flex flex-col gap-4">
              {details.map(({ icon: Icon, label, value, href, copy }) => (
                <li
                  key={label}
                  className="luxury-panel flex items-center justify-between gap-4 rounded-2xl border border-cream/10 bg-chocolate/40 p-4 sm:p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-espresso text-caramel">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] tracking-[0.2em] text-cream/50 uppercase">{label}</span>
                      {href ? (
                        <a href={href} className="text-sm text-cream transition hover:text-caramel sm:text-base">
                          {value}
                        </a>
                      ) : (
                        <span className="text-sm text-cream sm:text-base">{value}</span>
                      )}
                    </div>
                  </div>
                  {copy && <CopyButton value={value} label={label} />}
                </li>
              ))}
            </ul>

            <div className="luxury-panel flex flex-col gap-3 rounded-2xl border border-caramel/20 bg-chocolate/55 p-5">
              <div className="flex items-center gap-2.5 text-xs tracking-[0.2em] text-caramel uppercase">
                <Clock className="size-4" aria-hidden="true" />
                <span>Baking Hours &amp; Freshness</span>
              </div>
              <p className="text-sm leading-relaxed text-cream/75">
                Monday – Sunday &bull; 9:00 AM to 9:00 PM. Trays come out warm throughout the day, packed fresh to order in keepsake boxes.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {site.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-cream/15 px-5 py-2.5 text-sm text-cream/80 transition hover:border-caramel hover:text-caramel"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <Reveal className="md:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  )
}
