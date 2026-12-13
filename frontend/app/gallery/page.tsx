import type { Metadata } from 'next'
import { GalleryExperience } from '@/components/gallery/gallery-grid'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A visual tour of 100% eggless The Kukki Atlas cookies, brownies and the artisan kitchen behind them.',
}

export default function GalleryPage() {
  return (
    <>
      <GalleryExperience />
      <FinalCta
        title="Ready for the real thing?"
        highlight={['real']}
        cta={{ label: 'Contact Us', href: '/contact' }}
        image="/images/cookie-stack.png"
      />
    </>
  )
}
