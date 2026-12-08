export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items]
  return (
    <div
      className="relative overflow-hidden border-y border-caramel/25 bg-gradient-to-r from-cocoa via-chocolate to-cocoa py-4 sm:py-5"
      aria-hidden="true"
    >
      <div className="[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee flex w-max items-center gap-8 sm:gap-12">
          {row.map((item, i) => (
            <span
              key={i}
              className="flex items-center gap-8 font-serif text-xl whitespace-nowrap sm:gap-12 sm:text-2xl md:text-3xl"
            >
              <span className={i % 2 === 0 ? 'text-cream/90' : 'text-gold-gradient italic'}>{item}</span>
              <span className="text-sm text-caramel/75">&#10022;</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
