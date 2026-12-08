import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { GalleryGrid } from '@/components/gallery/gallery-grid'
import { FinalCta } from '@/components/site/final-cta'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A visual tour of SWEET BITE cookies, brownies and the kitchen behind them.',
}

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="Feast with your eyes first."
        highlight={['eyes']}
        intro="Melted chocolate, golden edges and glossy crackle tops. A closer look at what comes out of our ovens."
        image="/images/chocolate-pour.png"
      />
      <GalleryGrid />
      <FinalCta title="Ready for the real thing?" highlight={['real']} cta={{ label: 'Contact Us', href: '/contact' }} image="/images/oven-tray.png" />
    </>
  )
}
