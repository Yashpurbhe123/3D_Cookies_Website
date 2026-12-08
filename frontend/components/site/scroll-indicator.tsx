export function ScrollIndicator() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 sm:flex md:bottom-7">
      <span className="text-[10px] tracking-[0.35em] text-cream/50 uppercase">Scroll</span>
      <span className="relative h-10 w-px overflow-hidden bg-cream/15 md:h-12">
        <span className="animate-scroll-line absolute inset-0 bg-caramel" />
      </span>
    </div>
  )
}
