'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { navLinks, site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { VegMark } from './veg-badge'

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

const primaryLinks = navLinks.filter((l) => l.href !== '/contact')

export function Header() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const contactActive = isActive(pathname, '/contact')

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={{ y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'mx-auto max-w-[94rem] transition-[padding] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]',
          scrolled ? 'px-3 pt-2.5 sm:px-5 lg:px-6' : 'px-3 pt-3 sm:px-5 lg:px-6 md:pt-3.5',
        )}
      >
        <div
          className={cn(
            'relative flex items-center justify-between gap-3 overflow-hidden transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]',
            scrolled
              ? 'luxury-panel rounded-2xl border border-caramel/40 bg-cocoa/92 px-4 py-2 backdrop-blur-2xl sm:px-5'
              : 'rounded-2xl border border-cream/15 bg-gradient-to-b from-cocoa/90 to-cocoa/60 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6',
          )}
        >
          {/* Left: Brand */}
          <Logo onClick={() => setOpen(false)} />

          {/* Center: Bold editorial navigation with dual-layer roll hover & strong active bar */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 xl:gap-1.5">
              {primaryLinks.map((link, idx) => {
                const active = isActive(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[13px] font-bold tracking-[0.02em] whitespace-nowrap transition-colors duration-200 xl:px-3.5 xl:text-sm',
                        active ? 'bg-caramel/15 text-cream' : 'text-cream/80 hover:bg-cream/5 hover:text-cream',
                      )}
                    >
                      <span
                        className={cn(
                          'font-serif text-[11px] font-bold italic transition-all duration-200',
                          active ? 'text-caramel opacity-100' : 'text-caramel/75 opacity-0 group-hover:opacity-100',
                        )}
                      >
                        0{idx + 1}
                      </span>

                      <span className="relative block h-5 overflow-hidden">
                        <span className="block leading-5 font-bold transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                          {link.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className="block leading-5 font-serif font-bold text-caramel italic transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full"
                        >
                          {link.label}
                        </span>
                      </span>

                      {active && (
                        <motion.span
                          layoutId="nav-active-line"
                          className="absolute right-2.5 bottom-0 left-2.5 flex flex-col items-center"
                          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <span className="h-[2.5px] w-full rounded-full bg-gradient-to-r from-caramel/70 via-cream to-caramel/70 shadow-[0_0_12px_var(--caramel)]" />
                        </motion.span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right: Bold Pure Veg tag + Solid Caramel Contact CTA + Mobile Toggle */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Tablet quick collection links */}
            <div className="hidden items-center gap-1 md:flex lg:hidden">
              {['/cookies', '/brownies', '/how-we-make'].map((href) => {
                const link = primaryLinks.find((l) => l.href === href)!
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'relative rounded-lg px-2 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap transition-colors',
                      active ? 'bg-caramel/15 text-caramel' : 'text-cream/85 hover:text-cream',
                    )}
                  >
                    {link.label}
                    {active && <span className="absolute right-2 bottom-0 left-2 h-[2px] rounded-full bg-caramel" />}
                  </Link>
                )
              })}
            </div>

            <span
              className="hidden items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/45 px-3 py-1 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-emerald-200 uppercase xl:inline-flex"
              title="100% Eggless & Pure Veg"
            >
              <VegMark className="size-3 shrink-0" />
              <span>Pure Veg</span>
            </span>

            <Link
              href="/contact"
              aria-current={contactActive ? 'page' : undefined}
              className={cn(
                'group hidden shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold tracking-wider whitespace-nowrap uppercase shadow-[0_8px_24px_rgba(209,148,87,0.3)] transition-all duration-300 sm:inline-flex',
                contactActive
                  ? 'border-cream bg-cream text-cocoa'
                  : 'border-caramel bg-caramel text-cocoa hover:border-cream hover:bg-cream',
              )}
            >
              <span>Contact</span>
              <span className="relative flex size-4 items-center justify-center overflow-hidden">
                <ArrowUpRight className="size-3.5 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-3 group-hover:-translate-y-3" />
                <ArrowUpRight className="absolute -bottom-3 -left-3 size-3.5 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-3 group-hover:-translate-y-3" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex size-10 items-center justify-center rounded-xl border border-cream/20 bg-chocolate/80 text-cream transition-colors hover:border-caramel hover:text-caramel lg:hidden"
            >
              {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>

          {/* Hairline bottom scroll progress thread */}
          <motion.span
            aria-hidden="true"
            style={{ scaleX }}
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-caramel/60 via-caramel to-cream"
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 -z-10 flex flex-col justify-between overflow-y-auto bg-cocoa/98 px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,color-mix(in_oklab,var(--caramel)_16%,transparent),transparent_55%)]"
            />
            <nav aria-label="Mobile" className="relative my-auto py-4">
              <ul className="flex flex-col gap-1.5 sm:gap-3">
                {navLinks.map((link, i) => {
                  const active = isActive(pathname, link.href)
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.02 + i * 0.025, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group flex items-baseline justify-between border-b border-cream/10 py-2.5 font-serif text-2xl font-bold tracking-tight transition-colors sm:py-3 sm:text-4xl',
                          active ? 'text-caramel italic' : 'text-cream hover:text-caramel',
                        )}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-sans text-xs font-bold tracking-[0.2em] text-caramel/80 not-italic">
                            0{i + 1}
                          </span>
                          {link.label}
                        </span>
                        <ArrowUpRight className="size-5 text-caramel/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  )
                })}
              </ul>
            </nav>
            <div className="relative flex flex-col gap-3 border-t border-cream/10 pt-5 text-sm text-cream/70 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-1">
                <p className="font-serif text-base font-bold text-cream/90 italic">{site.tagline}</p>
                <a href={`mailto:${site.contact.email}`} className="text-xs font-medium text-cream/65 hover:text-caramel">
                  {site.contact.email}
                </a>
              </div>
              <div className="flex gap-4">
                {site.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-xs font-bold tracking-wider text-caramel uppercase">
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
