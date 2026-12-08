// Illustrative product concepts — edit names, copy and imagery freely.

export type CookieLook = {
  dough: string
  edge: string
  chips: string
  chipStyle: 'chips' | 'chunks' | 'pools'
}

export type BrownieTopping = 'crackle' | 'ganache' | 'walnut' | 'molten' | 'swirl'

export type BrownieLook = {
  crumb: string
  crust: string
  topping: BrownieTopping
}

export type SensoryProfile = {
  crunch: number
  melt: number
  cocoa: number
  richness: number
}

type BaseProduct = {
  slug: string
  name: string
  tagline: string
  description: string
  notes: string[]
  serving: string
  profile: SensoryProfile
  image: string
}

export type Cookie = BaseProduct & { category: 'cookie'; look: CookieLook }
export type Brownie = BaseProduct & { category: 'brownie'; look: BrownieLook }
export type Product = Cookie | Brownie

export const cookies: Cookie[] = [
  {
    category: 'cookie',
    slug: 'classic-chocolate-chip',
    name: 'Classic Chocolate Chip',
    tagline: 'The one that started it all.',
    description:
      'Brown-butter dough, crisp golden edges and a soft centre studded with pools of dark chocolate, finished with a pinch of flaky salt.',
    notes: ['Brown butter', 'Dark chocolate', 'Sea salt'],
    serving: 'Warm 12s • Pairs with Cold Milk or Espresso',
    profile: { crunch: 72, melt: 86, cocoa: 70, richness: 82 },
    image: '/images/classic-chocolate-chip.png',
    look: { dough: '#9c6c44', edge: '#5c371e', chips: '#200f08', chipStyle: 'pools' },
  },
  {
    category: 'cookie',
    slug: 'double-chocolate',
    name: 'Double Chocolate Cookie',
    tagline: 'Chocolate, then more chocolate.',
    description:
      'A deep cocoa dough folded with dark chocolate chunks that melt into glossy ribbons with every warm bite.',
    notes: ['Dutch cocoa', 'Dark chunks', 'Fudgy centre'],
    serving: 'Warm 15s • Pairs with Cappuccino or Vanilla Bean Gelato',
    profile: { crunch: 58, melt: 92, cocoa: 96, richness: 90 },
    image: '/images/double-chocolate-cookie.png',
    look: { dough: '#4a2b1d', edge: '#2a160c', chips: '#160905', chipStyle: 'chunks' },
  },
  {
    category: 'cookie',
    slug: 'choco-chunk',
    name: 'Choco Chunk Cookie',
    tagline: 'Big chunks. Bigger feelings.',
    description:
      'Hand-chopped milk and dark chocolate in generous chunks, baked thick so the middle stays gooey.',
    notes: ['Milk chocolate', 'Dark chocolate', 'Thick-baked'],
    serving: 'Warm 15s • Pairs with Flat White or Oat Latte',
    profile: { crunch: 68, melt: 94, cocoa: 82, richness: 88 },
    image: '/images/choco-chunk-cookie.png',
    look: { dough: '#a5754b', edge: '#633c20', chips: '#2b140a', chipStyle: 'chunks' },
  },
  {
    category: 'cookie',
    slug: 'red-velvet',
    name: 'Red Velvet Cookie',
    tagline: 'Velvet soft, quietly bold.',
    description:
      'A gentle cocoa red velvet dough with creamy white chocolate pieces and a tender, crinkled top.',
    notes: ['Red velvet', 'White chocolate', 'Soft crinkle'],
    serving: 'Room Temp • Pairs with Iced Latte or Ceremonial Matcha',
    profile: { crunch: 45, melt: 84, cocoa: 62, richness: 85 },
    image: '/images/red-velvet-cookie.png',
    look: { dough: '#8e1f22', edge: '#5a1012', chips: '#f3e4cc', chipStyle: 'chunks' },
  },
  {
    category: 'cookie',
    slug: 'caramel-crunch',
    name: 'Caramel Crunch Cookie',
    tagline: 'Golden, buttery, a little salty.',
    description:
      'Toffee pieces baked into a buttery dough, crowned with a drizzle of salted caramel for a crisp-then-chewy bite.',
    notes: ['Salted caramel', 'Toffee', 'Butter'],
    serving: 'Serve Crisp • Pairs with Salted Espresso or Chai',
    profile: { crunch: 88, melt: 76, cocoa: 55, richness: 86 },
    image: '/images/caramel-crunch-cookie.png',
    look: { dough: '#ad7b4a', edge: '#6e4522', chips: '#a65e20', chipStyle: 'chips' },
  },
]

export const brownies: Brownie[] = [
  {
    category: 'brownie',
    slug: 'classic-fudge',
    name: 'Classic Fudge Brownie',
    tagline: 'Dense, shiny, unapologetic.',
    description:
      'The signature: a paper-thin crackle crust over a dense, fudgy middle made with melted dark chocolate and butter.',
    notes: ['Crackle top', 'Fudgy', 'Dark chocolate'],
    serving: 'Warm 15s • Pairs with Espresso or Sea-Salt Cream',
    profile: { crunch: 48, melt: 90, cocoa: 92, richness: 94 },
    image: '/images/classic-fudge-brownie.png',
    look: { crumb: '#2e150b', crust: '#4a2414', topping: 'crackle' },
  },
  {
    category: 'brownie',
    slug: 'triple-chocolate',
    name: 'Triple Chocolate Brownie',
    tagline: 'Three chocolates, one moment.',
    description:
      'Dark, milk and white chocolate layered into the batter and finished with a glossy dark ganache.',
    notes: ['Ganache', 'Three chocolates', 'Glossy finish'],
    serving: 'Chilled or Warm • Pairs with Black Americano',
    profile: { crunch: 35, melt: 96, cocoa: 98, richness: 96 },
    image: '/images/triple-chocolate-brownie.png',
    look: { crumb: '#2a1209', crust: '#1b0a05', topping: 'ganache' },
  },
  {
    category: 'brownie',
    slug: 'walnut',
    name: 'Walnut Brownie',
    tagline: 'Fudge meets toasted crunch.',
    description:
      'Toasted walnut halves pressed into a crackly top, adding warm, nutty crunch to every fudgy square.',
    notes: ['Toasted walnuts', 'Crackle top', 'Nutty'],
    serving: 'Warm 10s • Pairs with Cortado or Spiced Black Tea',
    profile: { crunch: 82, melt: 84, cocoa: 86, richness: 90 },
    image: '/images/walnut-brownie.png',
    look: { crumb: '#33180c', crust: '#4c2615', topping: 'walnut' },
  },
  {
    category: 'brownie',
    slug: 'belgian-chocolate',
    name: 'Belgian Chocolate Brownie',
    tagline: 'A molten heart, every time.',
    description:
      'Made with Belgian-style dark chocolate and baked just enough to leave a molten, glossy centre.',
    notes: ['Molten centre', 'Belgian-style chocolate', 'Cocoa dusted'],
    serving: 'Warm 18s • Pairs with Vanilla Bean Scoop',
    profile: { crunch: 42, melt: 99, cocoa: 95, richness: 98 },
    image: '/images/belgian-chocolate-brownie.png',
    look: { crumb: '#26100a', crust: '#3b1b0f', topping: 'molten' },
  },
  {
    category: 'brownie',
    slug: 'red-velvet-brownie',
    name: 'Red Velvet Brownie',
    tagline: 'Rich red, swirled in cream.',
    description:
      'A fudgy red velvet base with a tangy cream cheese swirl marbled through the top.',
    notes: ['Red velvet', 'Cream cheese swirl', 'Tender crumb'],
    serving: 'Slightly Chilled • Pairs with Cold Brew or Rose Tea',
    profile: { crunch: 32, melt: 88, cocoa: 68, richness: 89 },
    image: '/images/red-velvet-brownie.png',
    look: { crumb: '#6e1518', crust: '#801c1f', topping: 'swirl' },
  },
]

export const galleryImages = [
  { src: '/images/cookie-stack.png', alt: 'A stack of chocolate chip cookies with melted chocolate stretching from the top cookie', category: 'Cookies', w: 3, h: 4 },
  { src: '/images/chocolate-pour.png', alt: 'Glossy melted chocolate pouring onto stacked brownies', category: 'Chocolate', w: 4, h: 3 },
  { src: '/images/classic-fudge-brownie.png', alt: 'Classic fudge brownie with a shiny crackled top', category: 'Brownies', w: 1, h: 1 },
  { src: '/images/baker-hands.png', alt: 'Baker scooping cookie dough onto a tray', category: 'Behind the scenes', w: 3, h: 4 },
  { src: '/images/classic-chocolate-chip.png', alt: 'Chocolate chip cookie with melted chocolate pools and sea salt', category: 'Cookies', w: 1, h: 1 },
  { src: '/images/ingredients.png', alt: 'Dark chocolate, cocoa, cultured butter, roasted pecans, vanilla and flour arranged on dark wood', category: 'Ingredients', w: 4, h: 3 },
  { src: '/images/brownie-cross-section.png', alt: 'Close-up of a fudgy brownie cross-section', category: 'Close-ups', w: 3, h: 4 },
  { src: '/images/triple-chocolate-brownie.png', alt: 'Triple chocolate brownie with glossy ganache', category: 'Brownies', w: 1, h: 1 },
  { src: '/images/oven-tray.png', alt: 'Fresh cookies on a tray just out of the oven', category: 'Behind the scenes', w: 4, h: 3 },
  { src: '/images/choco-chunk-cookie.png', alt: 'Choco chunk cookie broken in half with a gooey centre', category: 'Close-ups', w: 1, h: 1 },
  { src: '/images/red-velvet-cookie.png', alt: 'Red velvet cookie with white chocolate chunks', category: 'Cookies', w: 1, h: 1 },
  { src: '/images/belgian-chocolate-brownie.png', alt: 'Belgian chocolate brownie with molten centre', category: 'Brownies', w: 1, h: 1 },
  { src: '/images/caramel-crunch-cookie.png', alt: 'Caramel crunch cookie with salted caramel drizzle', category: 'Cookies', w: 1, h: 1 },
  { src: '/images/walnut-brownie.png', alt: 'Walnut brownie with toasted walnuts on top', category: 'Brownies', w: 1, h: 1 },
  { src: '/images/double-chocolate-cookie.png', alt: 'Double chocolate cookie with dark chocolate chunks', category: 'Close-ups', w: 1, h: 1 },
  { src: '/images/red-velvet-brownie.png', alt: 'Red velvet brownie with cream cheese swirl', category: 'Brownies', w: 1, h: 1 },
] as const
