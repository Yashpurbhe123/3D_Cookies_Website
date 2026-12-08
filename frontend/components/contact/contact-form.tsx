'use client'

import { useActionState, useEffect, useState } from 'react'
import { ArrowUpRight, Check, Package, RotateCcw } from 'lucide-react'
import { sendMessage, type ContactState } from '@/app/contact/actions'
import { VegBadge } from '@/components/site/veg-badge'
import { brownies, cookies } from '@/lib/products'
import { cn } from '@/lib/utils'

const initial: ContactState = { status: 'idle' }

const INQUIRY_TYPES = ['Custom Box', 'Gifting & Events', 'Corporate', 'Question'] as const
const BOX_SIZES = ['Box of 4', 'Box of 8', 'Box of 12', 'Event Hamper'] as const
const ALL_PRODUCTS = [...cookies, ...brownies]

function Field({ id, label, error, textarea, ...props }: {
  id: string; label: string; error?: string; textarea?: boolean
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const cls = cn(
    'w-full rounded-2xl border bg-cocoa/60 px-4 py-3.5 text-sm text-cream outline-none transition-colors placeholder:text-cream/35 focus:border-caramel sm:text-base',
    error ? 'border-destructive' : 'border-cream/15',
  )
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[11px] font-medium tracking-[0.2em] text-caramel uppercase">
        {label}
      </label>
      {textarea ? (
        <textarea id={id} name={id} rows={4} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cn(cls, 'resize-none')} {...props} />
      ) : (
        <input id={id} name={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cls} {...props} />
      )}
      {error && <p id={`${id}-error`} className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(sendMessage, initial)
  const [inquiryType, setInquiryType] = useState<(typeof INQUIRY_TYPES)[number]>('Custom Box')
  const [boxSize, setBoxSize] = useState<(typeof BOX_SIZES)[number]>('Box of 8')
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([])

  useEffect(() => {
    const item = new URLSearchParams(window.location.search).get('item')
    if (!item) return
    const match = ALL_PRODUCTS.find((p) => p.slug === item)
    if (match) {
      setInquiryType('Custom Box')
      setSelectedSlugs((prev) => (prev.includes(match.slug) ? prev : [...prev, match.slug]))
    }
  }, [])

  const toggleFlavour = (slug: string) => {
    setSelectedSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
  }

  const selectedNames = ALL_PRODUCTS.filter((p) => selectedSlugs.includes(p.slug)).map((p) => p.name)

  if (state.status === 'success') {
    return (
      <div role="status" className="luxury-panel flex flex-col items-start gap-6 rounded-[2rem] border border-caramel/45 bg-gradient-to-b from-chocolate/85 to-cocoa p-8 sm:p-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-caramel text-cocoa">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <span className="text-xs tracking-[0.22em] text-caramel uppercase">Note received</span>
          <p className="font-serif text-3xl text-cream sm:text-4xl">{state.message}</p>
        </div>

        {state.summary && (
          <div className="flex w-full flex-col gap-3 rounded-2xl border border-cream/12 bg-cocoa/65 p-5 text-sm text-cream/80">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-caramel/30 px-3 py-1 text-xs text-caramel">
                {state.summary.inquiryType}
              </span>
              {state.summary.inquiryType !== 'Question' && (
                <span className="rounded-full border border-cream/15 px-3 py-1 text-xs text-cream/85">
                  {state.summary.boxSize}
                </span>
              )}
            </div>
            {state.summary.flavours.length > 0 && (
              <p className="text-xs leading-relaxed text-cream/70">
                Selected Eggless Flavours: <span className="text-cream">{state.summary.flavours.join(', ')}</span>
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-cream uppercase transition hover:border-caramel hover:text-caramel"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Send Another Note
        </button>
      </div>
    )
  }

  const showBoxOptions = inquiryType !== 'Question'

  return (
    <form
      action={action}
      noValidate
      className="luxury-panel flex flex-col gap-7 rounded-[2rem] border border-cream/12 bg-gradient-to-b from-chocolate/75 to-cocoa/90 p-6 sm:p-9"
    >
      <input type="hidden" name="inquiryType" value={inquiryType} />
      <input type="hidden" name="boxSize" value={showBoxOptions ? boxSize : 'N/A'} />
      <input type="hidden" name="flavours" value={selectedNames.join(', ')} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream/10 pb-5">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] tracking-[0.22em] text-caramel uppercase">Studio concierge</span>
          <h2 className="font-serif text-2xl text-cream sm:text-3xl">Compose your bake request</h2>
        </div>
        <VegBadge label="100% Eggless • Pure Veg" />
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-[11px] font-medium tracking-[0.2em] text-caramel uppercase">1. What are we baking for?</span>
        <div className="flex flex-wrap gap-2">
          {INQUIRY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setInquiryType(type)}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-medium transition-all sm:text-sm',
                inquiryType === type
                  ? 'border-caramel bg-caramel text-cocoa shadow-sm'
                  : 'border-cream/15 bg-cocoa/45 text-cream/75 hover:border-cream/35 hover:text-cream',
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {showBoxOptions && (
        <div className="flex flex-col gap-5 rounded-2xl border border-cream/10 bg-cocoa/45 p-4 sm:p-5">
          <div className="flex flex-col gap-2.5">
            <span className="flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-caramel uppercase">
              <Package className="size-3.5" aria-hidden="true" />
              2. Preferred Box Format
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BOX_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBoxSize(size)}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                    boxSize === size
                      ? 'border-caramel bg-espresso text-cream shadow-[0_0_16px_rgba(209,148,87,0.18)]'
                      : 'border-cream/12 bg-cocoa/50 text-cream/70 hover:border-cream/30',
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium tracking-[0.2em] text-caramel uppercase">
                3. Pick Your Eggless Flavours (optional)
              </span>
              {selectedSlugs.length > 0 && (
                <span className="text-[11px] text-cream/65">{selectedSlugs.length} selected</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PRODUCTS.map((p) => {
                const picked = selectedSlugs.includes(p.slug)
                return (
                  <button
                    key={p.slug}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => toggleFlavour(p.slug)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all',
                      picked
                        ? 'border-caramel/75 bg-caramel/20 text-cream'
                        : 'border-cream/12 bg-cocoa/40 text-cream/65 hover:border-cream/30 hover:text-cream',
                    )}
                  >
                    {picked && <Check className="size-3 text-caramel" aria-hidden="true" />}
                    <span>{p.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="name"
          label="Your name"
          placeholder="Aarav Mehta"
          autoComplete="name"
          required
          maxLength={80}
          error={state.errors?.name}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          maxLength={160}
          error={state.errors?.email}
        />
      </div>

      <Field
        id="message"
        label="Notes, preferred date or delivery details"
        placeholder="Tell us quantity, event date, dietary notes or a gift message..."
        textarea
        required
        maxLength={2000}
        error={state.errors?.message}
      />

      {state.status === 'error' && <p role="alert" className="text-sm text-destructive">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="group inline-flex h-13 items-center gap-3 self-start rounded-full bg-caramel pr-2 pl-6 text-sm font-semibold text-cocoa transition-colors hover:bg-cream disabled:opacity-60"
      >
        {pending ? 'Sending...' : 'Send Request'}
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-cocoa text-caramel transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-4" />
        </span>
      </button>
    </form>
  )
}

export function ContactForm() {
  const [formKey, setFormKey] = useState(0)
  return <ContactFormInner key={formKey} onReset={() => setFormKey((k) => k + 1)} />
}
