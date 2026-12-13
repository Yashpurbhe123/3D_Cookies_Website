export type ContactState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Record<string, string>
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+\d\s().-]{7,20}$/

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()

  const errors: Record<string, string> = {}
  if (name.length < 2 || name.length > 80) errors.name = 'Please enter your name (2-80 characters).'
  if (!EMAIL.test(email) || email.length > 160) errors.email = 'Please enter a valid email address.'
  if (!PHONE.test(phone) || phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid phone number.'
  }

  if (Object.keys(errors).length) {
    return { status: 'error', errors, message: 'Please check the highlighted fields.' }
  }

  // Connect an email or CRM provider here to receive contact inquiries.
  return {
    status: 'success',
    message: `Thank you, ${name}. We have received your details and will get in touch soon.`,
  }
}
