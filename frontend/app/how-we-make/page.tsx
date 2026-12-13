import type { Metadata } from 'next'
import { HowWeMakeExperience } from '@/components/how-we-make/how-we-make-experience'

export const metadata: Metadata = {
  title: 'How We Make',
  description:
    'Experience the 10-stage scroll-driven 3D story of how The Kukki Atlas crafts 100% eggless artisan cookies from raw ingredients to oven-fresh perfection.',
}

export default function HowWeMakePage() {
  return <HowWeMakeExperience />
}
