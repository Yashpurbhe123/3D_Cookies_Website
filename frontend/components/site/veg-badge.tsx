import { cn } from '@/lib/utils'

export function VegMark({ className, title = '100% Eggless & Pure Veg' }: { className?: string; title?: string }) {
  return (
    <span
      title={title}
      aria-label={title}
      className={cn(
        'inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-emerald-400/90 bg-cocoa/80',
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
    </span>
  )
}

export function VegBadge({
  label = '100% Eggless • Pure Veg',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/35 px-3 py-1 text-[11px] font-medium tracking-[0.16em] text-emerald-200 uppercase backdrop-blur-md',
        className,
      )}
    >
      <VegMark className="size-3.5" />
      <span>{label}</span>
    </span>
  )
}
