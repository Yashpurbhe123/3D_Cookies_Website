import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className, onClick, compact = false }: { className?: string; onClick?: () => void; compact?: boolean }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="SWEET BITE home"
      className={cn('group inline-flex shrink-0 items-center gap-2.5 text-cream sm:gap-3', className)}
    >
      <span
        aria-hidden="true"
        className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#e2a86b] via-caramel to-[#8e5222] text-cocoa shadow-[inset_0_1px_1px_rgba(255,242,223,0.45),0_4px_12px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-105"
      >
        <span className="font-serif text-lg font-extrabold tracking-tight">S</span>
        <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-cocoa" />
        <span className="absolute bottom-1.5 left-1.5 size-1 rounded-full bg-cocoa/65" />
      </span>
      <span className="flex shrink-0 flex-col leading-none">
        <span className="font-serif text-lg font-bold tracking-tight whitespace-nowrap sm:text-xl">
          SWEET<span className="font-bold text-caramel italic"> BITE</span>
        </span>
        {!compact && (
          <span className="hidden text-[9px] font-bold tracking-[0.28em] whitespace-nowrap text-cream/65 uppercase sm:block">
            Artisan Bakery
          </span>
        )}
      </span>
    </Link>
  )
}
