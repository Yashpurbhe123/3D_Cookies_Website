'use client'

import { useActionState } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { sendMessage, type ContactState } from '@/app/contact/actions'
import { cn } from '@/lib/utils'

const initial: ContactState = { status: 'idle' }

function Field({ id, label, error, textarea, ...props }: {
  id: string; label: string; error?: string; textarea?: boolean
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const cls = cn(
    'peer w-full border-b bg-transparent pt-7 pb-3 text-cream outline-none transition-colors placeholder:text-transparent focus:border-caramel',
    error ? 'border-destructive' : 'border-cream/20',
  )
  return (
    <div className="relative flex flex-col gap-1">
      {textarea ? (
        <textarea id={id} name={id} rows={5} placeholder={label} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cn(cls, 'resize-none')} {...props} />
      ) : (
        <input id={id} name={id} placeholder={label} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={cls} {...props} />
      )}
      <label htmlFor={id} className="pointer-events-none absolute top-1 left-0 text-xs tracking-[0.2em] text-caramel uppercase">
        {label}
      </label>
      {error && <p id={`${id}-error`} className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initial)

  if (state.status === 'success') {
    return (
      <div role="status" className="flex flex-col items-start gap-5 rounded-3xl border border-caramel/40 bg-chocolate p-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-caramel text-cocoa">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <p className="font-serif text-3xl text-cream">{state.message}</p>
      </div>
    )
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-8">
      <div className="grid gap-8 sm:grid-cols-2">
        <Field id="name" label="Your name" autoComplete="name" required maxLength={80} error={state.errors?.name} />
        <Field id="email" label="Email" type="email" autoComplete="email" required maxLength={160} error={state.errors?.email} />
      </div>
      <Field id="message" label="Message" textarea required maxLength={2000} error={state.errors?.message} />
      {state.status === 'error' && <p role="alert" className="text-sm text-destructive">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="group inline-flex h-13 items-center gap-3 self-start rounded-full bg-caramel pr-2 pl-6 text-sm font-semibold text-cocoa transition-colors hover:bg-cream disabled:opacity-60"
      >
        {pending ? 'Sending...' : 'Send message'}
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-cocoa text-caramel transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-4" />
        </span>
      </button>
    </form>
  )
}
