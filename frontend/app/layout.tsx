import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fraunces, Manrope } from 'next/font/google'
import { SmoothScroll } from '@/components/site/smooth-scroll'
import { CustomCursor } from '@/components/site/custom-cursor'
import { Loader } from '@/components/site/loader'
import { Header } from '@/components/site/header'
import { Footer } from '@/components/site/footer'
import { HideOnRoute } from '@/components/site/footer-visibility'
import { ScrollTop } from '@/components/site/scroll-top'
import { BackgroundMusic } from '@/components/site/background-music'
import { site } from '@/lib/site'
import './globals.css'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['opsz', 'SOFT'], display: 'swap' })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: `${site.name} — 100% Eggless Pure Veg Cookies & Brownies`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ['/images/cookie-stack.png'],
    type: 'website',
  },
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png', sizes: '512x512' }],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#170c09',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} bg-background`}>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-caramel px-4 py-2 text-cocoa focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        <Loader />
        <SmoothScroll />
        <CustomCursor />
        {/* Subtle silk studio grain for tactile depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] opacity-[0.025] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
        <Header />
        <main id="main">{children}</main>
        <HideOnRoute pathPrefix="/how-we-make">
          <Footer />
        </HideOnRoute>
        <ScrollTop />
        <BackgroundMusic />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
