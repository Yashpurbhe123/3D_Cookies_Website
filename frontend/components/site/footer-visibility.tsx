'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'

export function HideOnRoute({ pathPrefix, children }: { pathPrefix: string; children: ReactNode }) {
  const pathname = usePathname()
  if (pathname?.startsWith(pathPrefix)) return null
  return <>{children}</>
}
