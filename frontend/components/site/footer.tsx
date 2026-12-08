import Link from 'next/link'
import { navLinks, site } from '@/lib/site'
import { Logo } from './logo'
import { VegBadge } from './veg-badge'

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-caramel/20 bg-gradient-to-b from-cocoa to-[#0d0604]">
      <div className="hairline-gold absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 pt-16 pb-8 sm:gap-16 sm:px-6 sm:pt-20 sm:pb-10 md:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-5">
            <Logo />
            <p className="max-w-sm font-serif text-xl leading-snug text-pretty text-cream/90 italic sm:text-2xl">
              {site.tagline}
            </p>
            <VegBadge label="100% Eggless • Pure Veg Kitchen" className="mt-1" />
          </div>
          <nav aria-label="Footer" className="lg:col-span-2">
            <h2 className="mb-4 text-xs tracking-[0.2em] text-caramel uppercase">Explore</h2>
            <ul className="flex flex-col gap-2.5">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream/70 transition-colors hover:text-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-2">
            <h2 className="mb-4 text-xs tracking-[0.2em] text-caramel uppercase">Follow</h2>
            <ul className="flex flex-col gap-2.5">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-sm text-cream/70 transition-colors hover:text-cream">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="mb-4 text-xs tracking-[0.2em] text-caramel uppercase">Say hello</h2>
            <address className="flex flex-col gap-2.5 text-sm text-cream/70 not-italic">
              <a href={`mailto:${site.contact.email}`} className="hover:text-cream">{site.contact.email}</a>
              <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="hover:text-cream">{site.contact.phone}</a>
              <span>{site.contact.address}</span>
            </address>
          </div>
        </div>
        <p aria-hidden="true" className="font-serif text-[16vw] leading-none tracking-tighter text-cream/[0.06] select-none sm:text-[14vw] lg:text-[12.5vw]">
          SWEET BITE
        </p>
        <div className="flex flex-col justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SWEET BITE. All rights reserved.</p>
          <p>100% Eggless &amp; Pure Vegetarian Cookies &amp; Brownies.</p>
        </div>
      </div>
    </footer>
  )
}
