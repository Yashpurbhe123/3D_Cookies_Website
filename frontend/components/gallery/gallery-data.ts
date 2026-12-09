import { brownies, cookies, type SensoryProfile } from '@/lib/products'

export type GalleryGroup = 'cookies' | 'brownies'

export type GalleryPhoto = {
  id: string
  src: string
  alt: string
  title: string
  subtitle: string
  group: GalleryGroup
  badge: string
  notes: string[]
  serving?: string
  profile?: SensoryProfile
  featuredSpan?: string
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'chocolate-pour',
    src: '/images/chocolate-pour.png',
    alt: 'Glossy melted Belgian dark chocolate pouring over warm eggless brownies',
    title: 'Midnight Couverture Pour',
    subtitle: 'Slow-tempered 70% dark chocolate cascading over warm fudgy slabs.',
    group: 'brownies',
    badge: 'Liquid Silk',
    notes: ['70% dark couverture', 'Warm ganache', 'Pure cocoa butter'],
    serving: 'Tempered at 31°C for mirror gloss',
    featuredSpan: 'lg:col-span-7 lg:row-span-2',
  },
  {
    id: 'cookie-stack',
    src: '/images/cookie-stack.png',
    alt: 'A towering stack of warm eggless chocolate chip cookies with molten pulls',
    title: 'The Molten Cookie Tower',
    subtitle: 'Hand-pulled warm batches glazed with molten semi-sweet pools.',
    group: 'cookies',
    badge: 'Hero Shot',
    notes: ['Brown butter dough', 'Flaky sea salt', 'Molten pools'],
    serving: 'Served warm straight from deck oven',
    featuredSpan: 'lg:col-span-5 lg:row-span-2',
  },
  ...cookies.map((c, idx) => ({
    id: `cookie-${c.slug}`,
    src: c.image,
    alt: c.name,
    title: c.name,
    subtitle: c.tagline,
    group: 'cookies' as const,
    badge: idx === 0 ? 'Bestseller' : '100% Eggless',
    notes: c.notes,
    serving: c.serving,
    profile: c.profile,
    featuredSpan: idx === 0 ? 'lg:col-span-4 lg:row-span-2' : 'lg:col-span-4 lg:row-span-1',
  })),
  {
    id: 'brownie-cross-section',
    src: '/images/brownie-cross-section.png',
    alt: 'Rich close-up cross-section of a dense eggless fudge brownie',
    title: 'Fudge Architecture',
    subtitle: 'Paper-thin crinkle top fracturing into a velvety truffle-dense crumb.',
    group: 'brownies',
    badge: 'Macro Crumb',
    notes: ['Crinkle crust', 'Truffle crumb', '100% Pure Veg'],
    serving: 'Chilled set for clean slicing',
    featuredSpan: 'lg:col-span-6 lg:row-span-2',
  },
  ...brownies.map((b, idx) => ({
    id: `brownie-${b.slug}`,
    src: b.image,
    alt: b.name,
    title: b.name,
    subtitle: b.tagline,
    group: 'brownies' as const,
    badge: idx === 3 ? 'Chef Signature' : 'Pure Veg',
    notes: b.notes,
    serving: b.serving,
    profile: b.profile,
    featuredSpan: idx === 0 ? 'lg:col-span-4 lg:row-span-2' : 'lg:col-span-4 lg:row-span-1',
  })),
]

export const GALLERY_FILTERS: { id: 'all' | GalleryGroup; label: string; count: number }[] = [
  { id: 'all', label: 'All Moments', count: GALLERY_PHOTOS.length },
  { id: 'cookies', label: 'Cookies', count: GALLERY_PHOTOS.filter((p) => p.group === 'cookies').length },
  { id: 'brownies', label: 'Brownies', count: GALLERY_PHOTOS.filter((p) => p.group === 'brownies').length },
]
