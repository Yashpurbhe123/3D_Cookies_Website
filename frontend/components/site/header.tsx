'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { navLinks, site } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

const primaryLinks = navLinks.filter((l) => l.href !== '/contact')

export function Header() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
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
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'mx-auto max-w-7xl px-4 transition-all duration-500 sm:px-6 md:px-8',
          scrolled ? 'pt-3' : 'pt-4 md:pt-5',
        )}
      >
        <div
          className={cn(
            'relative flex items-center justify-between gap-4 overflow-hidden rounded-full border px-3.5 py-2 transition-all duration-500 sm:px-5 sm:py-2.5',
            scrolled
              ? 'border-caramel/25 bg-cocoa/85 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-2xl'
              : 'border-cream/12 bg-cocoa/55 shadow-[0_10px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl',
          )}
        >
          <Logo onClick={() => setOpen(false)} />

          {/* Desktop centered pill navigation */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-cream/10 bg-chocolate/75 p-1">
              {primaryLinks.map((link) => {
                const active = isActive(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative block rounded-full px-4 py-1.5 text-[13px] font-medium tracking-wide transition-colors duration-300',
                        active ? 'text-cocoa' : 'text-cream/75 hover:text-cream',
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 -z-0 rounded-full bg-caramel shadow-[0_2px_10px_rgba(198,139,82,0.35)]"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10">{link.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right action group */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Tablet quick collection links */}
            <div className="hidden items-center gap-1 md:flex lg:hidden">
              {['/cookies', '/brownies'].map((href) => {
                const link = primaryLinks.find((l) => l.href === href)!
                const active = isActive(pathname, href)
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                      active ? 'bg-caramel text-cocoa' : 'text-cream/80 hover:bg-cream/10 hover:text-cream',
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            <Link
              href="/contact"
              aria-current={contactActive ? 'page' : undefined}
              className={cn(
                'group hidden items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-4 text-xs font-semibold tracking-wide transition-all duration-300 sm:inline-flex',
                contactActive
                  ? 'border-caramel bg-caramel text-cocoa'
                  : 'border-caramel/40 bg-caramel/12 text-cream hover:border-caramel hover:bg-caramel hover:text-cocoa',
              )}
            >
              <span>Order &amp; Contact</span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-7 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45',
                  contactActive ? 'bg-cocoa text-caramel' : 'bg-caramel text-cocoa',
                )}
              >
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex size-10 items-center justify-center rounded-full border border-cream/15 bg-chocolate/70 text-cream transition-colors hover:border-caramel hover:text-caramel lg:hidden"
            >
              {open ? <X className="size-4.5" aria-hidden="true" /> : <Menu className="size-4.5" aria-hidden="true" />}
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>

          {/* Subtle scroll progress bar at bottom edge of floating navbar */}
          <motion.span
            aria-hidden="true"
            style={{ scaleX }}
            className="pointer-events-none absolute right-6 bottom-0 left-6 h-[1.5px] origin-left bg-gradient-to-r from-caramel/40 via-caramel to-cream/70"
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 -z-10 flex flex-col justify-between overflow-y-auto bg-cocoa/98 px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,color-mix(in_oklab,var(--caramel)_16%,transparent),transparent_55%)]"
            />
            <nav aria-label="Mobile" className="relative my-auto py-6">
              <ul className="flex flex-col gap-3">
                {navLinks.map((link, i) => {
                  const active = isActive(pathname, link.href)
                  return (
                    <motion.li
                      key={link.href}
                      initial={{ y: 24, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.08 + i * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group flex items-baseline justify-between border-b border-cream/10 py-3 font-serif text-3xl tracking-tight transition-colors sm:text-5xl',
                          active ? 'text-caramel italic' : 'text-cream hover:text-caramel',
                        )}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-sans text-xs tracking-[0.2em] text-caramel/70 not-italic">
                            0{i + 1}
                          </span>
                          {link.label}
                        </span>
                        <ArrowUpRight className="size-5 text-caramel/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  )
                })}
              </ul>
            </nav>
            <div className="relative flex flex-col gap-3 border-t border-cream/10 pt-5 text-sm text-cream/70 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-1">
                <p className="font-serif text-base text-cream/90 italic">{site.tagline}</p>
                <a href={`mailto:${site.contact.email}`} className="text-xs text-cream/60 hover:text-caramel">
                  {site.contact.email}
                </a>
              </div>
              <div className="flex gap-4">
                {site.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-xs font-medium tracking-wider text-caramel uppercase">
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
