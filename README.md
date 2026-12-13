# The Kukki Atlas — 100% Eggless & Pure Veg 3D Cookies & Brownies Website

> *100% Eggless. Pure Veg. Pure Indulgence.*

An interactive, photorealistic 3D web experience for **The Kukki Atlas**, a **100% eggless, pure vegetarian** artisanal cookie and brownie bakery. Built with **Next.js (App Router)**, **React Three Fiber**, **Three.js**, **GSAP ScrollTrigger**, **Motion**, and **Tailwind CSS**.

---

## Features

- **Procedural 3D Cookies & Brownies (`components/three/`):**
  - High-detail solid fractured cookie chunks and sculpted brownie halves with jagged interlocking split seams (no flat `clippingPlanes` slices or plain boxes).
  - Procedural PBR texture synthesis (`DataTexture` albedo, normal, roughness, and ambient occlusion maps) for baked cookie dough, aerated brownie crumb, blistered Voronoi crackle crusts, marbled cream-cheese swirls, tempered chocolate ripples, and roasted walnuts.
  - Variant-specific 3D toppings: conformal melted chocolate pools, hand-chopped chocolate chunks, draped salted-caramel drizzles, flaky sea salt crystals, glossy ganache drips, chocolate shards & curls, gold-leaf flecks, walnut halves, and molten lava cores.
- **Interactive 3D & Scroll Choreography:**
  - Cursor-reactive 3D hero showcase wrapped in a tapered molten chocolate ribbon and floating chocolate curls, crumbs, and bokeh dust.
  - Drag-to-orbit (`PresentationControls`) and tap-to-break / tap-to-split animations in the product showcase and product explorer.
  - Scroll-driven **Signature Experience** (`GSAP ScrollTrigger`) transitioning seamlessly from a breaking cookie down to a splitting molten Belgian chocolate brownie.
  - Viewport-aware lazy WebGL mounting (`IntersectionObserver`), offscreen `frameloop` pausing, baked `ContactShadows`, ACES Filmic tone mapping, and adaptive DPR for smooth performance.
- **Custom UI & Multi-Device Experience:**
  - Floating frosted-glass navigation bar with scroll progress indicator and responsive mobile/tablet menu drawer.
  - Custom bitten-cookie icon cursor (`@media (pointer: fine)`) with velocity tilt and hover/press feedback.
  - Smooth wheel scrolling via **Lenis**, responsive layouts across mobile, tablet, and desktop, and Next.js image optimization (`AVIF` / `WebP` via `sharp`).

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack), React `19`, TypeScript `5.7.3` |
| **3D & WebGL** | Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9` |
| **Animation & Scroll** | GSAP `3.15.1` (`@gsap/react`, `ScrollTrigger`), `motion` `15.0.1`, Lenis `1.3.30` |
| **Styling & Icons** | Tailwind CSS `4.3.3` (`@tailwindcss/postcss`), `lucide-react`, `clsx`, `tailwind-merge` |
| **Image Optimization** | Next.js built-in Image Optimization (`sharp`, `AVIF` / `WebP`) |

---

## Pages & Routes

- **`/`** — Home page (Hero 3D Cookie, Showcase, Scroll-driven Signature Experience, Brand Values, Featured Collection Tabs, Story Preview)
- **`/cookies`** — Cookie Collection Hero, Interactive 3D Cookie Explorer (5 recipes), Grid, Quality & Baking Process
- **`/brownies`** — Brownie Collection Hero, Interactive 3D Brownie Explorer (5 recipes), Grid, Quality & Baking Process
- **`/about`** — Brand Story, Values & Craftsmanship Process
- **`/gallery`** — Filterable Photo Gallery (`all`, `cookies`, `brownies`, `kitchen`) with keyboard-accessible lightbox
- **`/contact`** — Contact Details & Server Action Contact Form (`app/contact/actions.ts`)

---

## Project Structure

```text
3D_Cookies_Website/
├── README.md
└── frontend/
    ├── app/
    │   ├── about/page.tsx
    │   ├── brownies/page.tsx
    │   ├── contact/
    │   │   ├── actions.ts
    │   │   └── page.tsx
    │   ├── cookies/page.tsx
    │   ├── gallery/page.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── template.tsx
    ├── components/
    │   ├── collection/          # CollectionHero, ProductExplorer, ProcessStory, sections
    │   ├── contact/             # ContactForm
    │   ├── gallery/             # GalleryGrid & lightbox
    │   ├── home/                # Hero, Showcase, Signature, Values, Featured, StoryPreview
    │   ├── site/                # Header, Footer, CustomCursor, Loader, Logo, Motion, SmoothScroll
    │   └── three/               # Procedural 3D Cookie, Brownie, PBR textures, geometry, lights & scenes
    ├── lib/
    │   ├── products.ts          # Cookie, brownie & gallery product catalog
    │   ├── site.ts              # Brand name, navigation links, contact & social details
    │   ├── use-media.ts         # Responsive media query & reduced-motion hooks
    │   └── utils.ts             # Class name helper (cn)
    ├── public/
    │   ├── apple-icon.png
    │   ├── icon.png
    │   └── images/              # Brand logo, product & kitchen photography
    ├── .gitignore
    ├── next.config.mjs
    ├── package.json
    ├── postcss.config.mjs
    └── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** `18+` (tested on `v22.22.0`)
- **npm** `10+`

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Preview

```bash
npm run build
npm start
```

### 4. Type Check

```bash
npx tsc --noEmit
```

---

## Customization

- **Brand & Contact Info:** Update `frontend/lib/site.ts` (`name`, `tagline`, `description`, `contact`, `socials`).
- **Products & Gallery:** Edit recipes, flavor notes, 3D material colors/toppings, and photography in `frontend/lib/products.ts`.
- **Contact Form Delivery:** Wire up your preferred email provider (such as Resend) inside `frontend/app/contact/actions.ts`.
