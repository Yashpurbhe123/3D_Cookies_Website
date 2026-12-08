export type ContactSummary = {
  inquiryType: string
  boxSize: string
  flavours: string[]
}

export type ContactState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Record<string, string>
  summary?: ContactSummary
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()
  const inquiryType = String(formData.get('inquiryType') ?? 'Custom Box').trim()
  const boxSize = String(formData.get('boxSize') ?? 'Box of 8').trim()
  const flavours = String(formData.get('flavours') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const errors: Record<string, string> = {}
  if (name.length < 2 || name.length > 80) errors.name = 'Please enter your name (2-80 characters).'
  if (!EMAIL.test(email) || email.length > 160) errors.email = 'Please enter a valid email address.'
  if (message.length < 10 || message.length > 2000) errors.message = 'Your message should be 10-2000 characters.'
  if (Object.keys(errors).length) return { status: 'error', errors, message: 'Please check the highlighted fields.' }

  // Connect an email provider (e.g. Resend) here to deliver messages to your inbox.
  return {
    status: 'success',
    message: `Thank you, ${name}. We've noted your 100% eggless request and will reply shortly.`,
    summary: { inquiryType, boxSize, flavours },
  }
}
