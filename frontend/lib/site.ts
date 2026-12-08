export const site = {
  name: 'SWEET BITE',
  tagline: 'Where Every Bite Becomes an Experience.',
  description:
    'SWEET BITE crafts premium cookies and signature brownies — small, indulgent moments made with real butter, deep chocolate, and a lot of love.',
  // Replace the placeholders below with your real brand details.
  contact: {
    email: 'hello@sweetbite.example',
    phone: '+00 000 000 0000',
    address: 'Your Bakery Street 00, Your City',
  },
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Facebook', href: 'https://facebook.com/' },
  ],
}

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Cookies', href: '/cookies' },
  { label: 'Brownies', href: '/brownies' },
  { label: 'About Us', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
] as const
