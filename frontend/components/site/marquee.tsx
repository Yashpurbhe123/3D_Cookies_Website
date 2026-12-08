export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items]
  return (
    <div className="overflow-hidden border-y border-cream/10 bg-caramel py-3.5 sm:py-4 md:py-5" aria-hidden="true">
      <div className="animate-marquee flex w-max gap-8 sm:gap-12">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 font-serif text-2xl whitespace-nowrap text-cocoa italic sm:gap-12 sm:text-3xl md:text-4xl">
            {item}
            <span className="size-2 rounded-full bg-cocoa sm:size-2.5" />
          </span>
        ))}
      </div>
    </div>
  )
}
