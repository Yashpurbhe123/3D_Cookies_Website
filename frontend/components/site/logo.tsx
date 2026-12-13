import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({
  className,
  onClick,
  compact = false,
  size = 'md',
}: {
  className?: string
  onClick?: () => void
  compact?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const markSize =
    size === 'lg'
      ? 'h-14 w-auto sm:h-16'
      : size === 'sm'
        ? 'h-9 w-auto'
        : 'h-10 w-auto sm:h-11'

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="The Kukki Atlas home"
      className={cn('group inline-flex shrink-0 items-center gap-2.5 text-cream sm:gap-3', className)}
    >
      <span
        aria-hidden="true"
        className="relative flex shrink-0 items-center justify-center transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3"
      >
        <Image
          src="/images/logo.png"
          alt=""
          width={646}
          height={587}
          priority
          sizes="(min-width: 640px) 80px, 60px"
          className={cn(markSize, 'object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]')}
        />
      </span>
      <span className="flex shrink-0 flex-col leading-none">
        <span
          className={cn(
            'font-serif font-bold tracking-tight whitespace-nowrap',
            size === 'lg' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg xl:text-xl',
          )}
        >
          The Kukki <span className="font-bold text-caramel italic">Atlas</span>
        </span>
        {!compact && (
          <span className="hidden text-[9px] font-bold tracking-[0.26em] whitespace-nowrap text-cream/65 uppercase sm:block">
            Cookie Bakery
          </span>
        )}
      </span>
    </Link>
  )
}
