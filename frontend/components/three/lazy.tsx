'use client'

import dynamic from 'next/dynamic'

function SceneLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="size-16 animate-pulse rounded-full bg-caramel/20" />
    </div>
  )
}

export const LazyHeroScene = dynamic(() => import('./hero-scene'), { ssr: false, loading: SceneLoading })
export const LazyProductScene = dynamic(() => import('./product-scene'), { ssr: false, loading: SceneLoading })
export const LazySignatureScene = dynamic(() => import('./signature-scene'), { ssr: false, loading: SceneLoading })
export const LazyHowWeMakeScene = dynamic(() => import('./how-we-make-scene'), { ssr: false, loading: SceneLoading })
