import type { Metadata } from 'next'
import { Mail, MapPin, Phone } from 'lucide-react'
import { PageHeader } from '@/components/site/page-header'
import { ContactForm } from '@/components/contact/contact-form'
import { Eyebrow, Reveal } from '@/components/site/motion'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with SWEET BITE for orders, events and sweet questions.',
}

export default function ContactPage() {
  const details = [
    { icon: Mail, label: 'Email', value: site.contact.email, href: `mailto:${site.contact.email}` },
    { icon: Phone, label: 'Phone', value: site.contact.phone, href: `tel:${site.contact.phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: 'Visit', value: site.contact.address },
  ]
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about something sweet."
        highlight={['sweet.']}
        intro="Orders, gifting, events or just a craving you want to share. Send us a note and we will get back to you."
        image="/images/cookie-stack.png"
      />
      <section className="bg-cocoa py-16 sm:py-24 lg:py-32" aria-label="Contact details and form">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 md:grid-cols-12 md:gap-16 md:px-8">
          <div className="flex flex-col gap-10 md:col-span-4">
            <Eyebrow>Reach us</Eyebrow>
            <ul className="flex flex-col gap-6">
              {details.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4 border-t border-cream/10 pt-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-espresso text-caramel">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs tracking-[0.2em] text-cream/50 uppercase">{label}</span>
                    {href ? <a href={href} className="text-cream hover:text-caramel">{value}</a> : <span className="text-cream">{value}</span>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              {site.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-cream/15 px-5 py-2 text-sm text-cream/80 hover:border-caramel hover:text-caramel">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <Reveal className="md:col-span-7 md:col-start-6">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  )
}
