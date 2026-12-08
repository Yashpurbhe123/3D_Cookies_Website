'use client'

import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { LazySignatureScene } from '@/components/three/lazy'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const chapters = [
  { at: 0, title: 'It begins with one cookie.', body: 'Thick, golden and still warm from the oven.' },
  { at: 0.22, title: 'Turned in the light.', body: 'Crisp caramelised edges, a soft and craggy centre.' },
  { at: 0.42, title: 'Then it breaks.', body: 'Chunks of chocolate, crumbs everywhere. The best part.' },
  { at: 0.6, title: 'Deeper into chocolate.', body: 'Down we go, toward something darker.' },
  { at: 0.8, title: 'The brownie reveal.', body: 'Glossy ganache, chocolate flowing, a molten heart.' },
]

export function Signature() {
  const sectionRef = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const barRef = useRef<HTMLSpanElement>(null)
  const [chapter, setChapter] = useState(0)

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? true : 1,
        onUpdate: (self) => {
          progress.current = self.progress
          if (barRef.current) barRef.current.style.transform = `scaleY(${self.progress})`
          let idx = 0
          chapters.forEach((c, i) => {
            if (self.progress >= c.at) idx = i
          })
          setChapter((prev) => (prev === idx ? prev : idx))
        },
      })
    },
    { scope: sectionRef },
  )

  const jumpToChapter = (at: number) => {
    const el = sectionRef.current
    if (!el) return
    const sectionTop = el.getBoundingClientRect().top + window.scrollY
    const distance = Math.max(0, el.offsetHeight - window.innerHeight)
    const targetY = sectionTop + distance * at + (at > 0 ? 4 : 0)
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  return (
    <section ref={sectionRef} className="relative h-[380svh] bg-cocoa sm:h-[440svh] md:h-[480svh]" aria-labelledby="signature-title">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--chocolate)_0%,var(--cocoa)_70%)]" />
        <LazySignatureScene progress={progress} className="absolute inset-0 h-full w-full" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-cocoa via-cocoa/60 to-transparent" />

        <div className="pointer-events-none relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pt-24 pb-8 sm:px-6 sm:pt-28 sm:pb-12 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="signature-title" className="text-[11px] font-medium tracking-[0.28em] text-caramel uppercase sm:text-xs">
              The Signature Experience
            </h2>
            <span className="rounded-full border border-cream/10 bg-cocoa/65 px-3 py-1 text-xs text-cream/65 tabular-nums backdrop-blur-md">
              {String(chapter + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-end justify-between gap-6 sm:gap-8">
            <div className="relative h-36 max-w-lg flex-1 sm:h-44 md:h-48" aria-live="polite">
              {chapters.map((c, i) => (
                <div
                  key={c.title}
                  className={cn(
                    'absolute inset-x-0 bottom-0 flex flex-col gap-2.5 transition-all duration-700 sm:gap-3',
                    i === chapter ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
                  )}
                  aria-hidden={i !== chapter}
                >
                  <p className="font-serif text-3xl leading-tight text-balance text-cream sm:text-4xl md:text-5xl lg:text-6xl">
                    {c.title}
                  </p>
                  <p className="max-w-md text-sm text-cream/70 sm:text-base">{c.body}</p>
                </div>
              ))}
            </div>
            <div className="pointer-events-auto hidden items-center gap-4 md:flex">
              <div className="flex flex-col gap-2" role="group" aria-label="Signature chapters">
                {chapters.map((c, i) => (
                  <button
                    key={c.title}
                    type="button"
                    aria-label={`Jump to chapter ${i + 1}: ${c.title}`}
                    aria-current={i === chapter ? 'step' : undefined}
                    onClick={() => jumpToChapter(c.at)}
                    className="group flex items-center justify-end gap-2 py-0.5 focus:outline-none"
                  >
                    <span
                      className={cn(
                        'block size-2 rounded-full transition-all duration-300',
                        i === chapter
                          ? 'scale-125 bg-caramel shadow-[0_0_10px_var(--caramel)]'
                          : 'bg-cream/25 group-hover:scale-110 group-hover:bg-cream/65',
                      )}
                    />
                  </button>
                ))}
              </div>
              <span aria-hidden="true" className="relative h-36 w-px overflow-hidden bg-cream/15">
                <span ref={barRef} className="absolute inset-0 origin-top scale-y-0 bg-caramel" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
