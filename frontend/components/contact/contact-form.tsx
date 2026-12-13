'use client'

import { useActionState, useState } from 'react'
import { ArrowUpRight, Check, RotateCcw } from 'lucide-react'
import { sendMessage, type ContactState } from '@/app/contact/actions'
import { VegBadge } from '@/components/site/veg-badge'
import { cn } from '@/lib/utils'

const initial: ContactState = { status: 'idle' }

function Field({
  id,
  label,
  error,
  ...props
}: {
  id: string
  label: string
  error?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const cls = cn(
    'w-full rounded-2xl border bg-cocoa/60 px-4 py-3.5 text-sm text-cream outline-none transition-colors placeholder:text-cream/35 focus:border-caramel sm:text-base',
    error ? 'border-destructive' : 'border-cream/15',
  )
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[11px] font-medium tracking-[0.2em] text-caramel uppercase">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cls}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(sendMessage, initial)

  if (state.status === 'success') {
    return (
      <div
        role="status"
        className="luxury-panel flex flex-col items-start gap-6 rounded-[2rem] border border-caramel/45 bg-gradient-to-b from-chocolate/85 to-cocoa p-8 sm:p-10"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-caramel text-cocoa">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <span className="text-xs tracking-[0.22em] text-caramel uppercase">Details received</span>
          <p className="font-serif text-3xl text-cream sm:text-4xl">{state.message}</p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-cream uppercase transition hover:border-caramel hover:text-caramel"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Send Another Message
        </button>
      </div>
    )
  }

  return (
    <form
      action={action}
      noValidate
      className="luxury-panel flex flex-col gap-6 rounded-[2rem] border border-cream/12 bg-gradient-to-b from-chocolate/75 to-cocoa/90 p-6 sm:p-9"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream/10 pb-5">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] tracking-[0.22em] text-caramel uppercase">Contact Us</span>
          <h2 className="font-serif text-2xl text-cream sm:text-3xl">Leave your details</h2>
        </div>
        <VegBadge label="100% Eggless • Pure Veg" />
      </div>

      <p className="text-sm leading-relaxed text-cream/70">
        Share your name, email, and phone number below and our team will reach out to you.
      </p>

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

      <Field
        id="phone"
        label="Phone number"
        type="tel"
        placeholder="+91 98765 43210"
        autoComplete="tel"
        required
        maxLength={20}
        error={state.errors?.phone}
      />

      {state.status === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="group inline-flex h-13 items-center gap-3 self-start rounded-full bg-caramel pr-2 pl-6 text-sm font-semibold text-cocoa transition-colors hover:bg-cream disabled:opacity-60"
      >
        {pending ? 'Sending...' : 'Send Details'}
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-cocoa text-caramel transition-transform duration-500 group-hover:rotate-45"
        >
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
