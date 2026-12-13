'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'

const TRACK_SRC = '/audio/prelude-no-6.mp3'
const MUTE_STORAGE_KEY = 'tka-bg-music-muted'
const TARGET_VOLUME = 0.24

/** Persistent ambient background soundtrack ("Prelude No. 6" by Chris Zabriskie, CC BY 4.0) with graceful fade & bottom-right control. */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const fadeRafRef = useRef<number>(0)
  const userMutedRef = useRef(false)

  const [playing, setPlaying] = useState(false)
  const [awaitingGesture, setAwaitingGesture] = useState(false)
  const [scrollTopVisible, setScrollTopVisible] = useState(false)

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current) {
      window.cancelAnimationFrame(fadeRafRef.current)
      fadeRafRef.current = 0
    }
  }, [])

  const fadeTo = useCallback(
    (target: number, durationMs: number, onComplete?: () => void) => {
      const audio = audioRef.current
      if (!audio) return
      cancelFade()
      const start = audio.volume
      const startedAt = performance.now()

      const tick = (now: number) => {
        const t = Math.min(1, (now - startedAt) / durationMs)
        // Smooth ease-out curve for gentle bakery ambiance
        const eased = 1 - Math.pow(1 - t, 3)
        audio.volume = Math.max(0, Math.min(1, start + (target - start) * eased))
        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(tick)
        } else {
          fadeRafRef.current = 0
          onComplete?.()
        }
      }

      fadeRafRef.current = window.requestAnimationFrame(tick)
    },
    [cancelFade],
  )

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || userMutedRef.current) return false
    try {
      audio.volume = 0
      await audio.play()
      setPlaying(true)
      setAwaitingGesture(false)
      fadeTo(TARGET_VOLUME, 1200)
      return true
    } catch {
      setPlaying(false)
      setAwaitingGesture(true)
      return false
    }
  }, [fadeTo])

  // Mirror ScrollTop visibility threshold so the control slides cleanly beside ScrollTop instead of overlapping
  useEffect(() => {
    const onScroll = () => setScrollTopVisible(window.scrollY > 420)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Attempt playback on mount, or unlock automatically on the visitor's first interaction unless muted
  useEffect(() => {
    let savedMuted = false
    try {
      savedMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1'
    } catch {}
    userMutedRef.current = savedMuted
    if (savedMuted) return

    let active = true
    let unlocked = false

    const cleanupUnlock = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true)
      window.removeEventListener('keydown', onFirstGesture, true)
      window.removeEventListener('touchstart', onFirstGesture, true)
    }

    const onFirstGesture = (e: Event) => {
      if (!active || unlocked || userMutedRef.current) return
      if (buttonRef.current && e.target instanceof Node && buttonRef.current.contains(e.target)) {
        cleanupUnlock()
        return
      }
      unlocked = true
      cleanupUnlock()
      void startPlayback()
    }

    void startPlayback().then((ok) => {
      if (!active) return
      if (ok) {
        unlocked = true
        return
      }
      window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true })
      window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true })
      window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true })
    })

    return () => {
      active = false
      cleanupUnlock()
      cancelFade()
    }
  }, [startPlayback, cancelFade])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return

    if (playing) {
      userMutedRef.current = true
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, '1')
      } catch {}
      setPlaying(false)
      setAwaitingGesture(false)
      fadeTo(0, 320, () => {
        audio.pause()
      })
    } else {
      userMutedRef.current = false
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, '0')
      } catch {}
      void startPlayback()
    }
  }

  return (
    <>
      <audio ref={audioRef} src={TRACK_SRC} loop preload="metadata" playsInline aria-hidden="true" />

      <div
        className={cn(
          'fixed bottom-3.5 z-[61] flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:bottom-5',
          scrollTopVisible ? 'right-[4.125rem] sm:right-[5rem]' : 'right-3.5 sm:right-5',
        )}
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={togglePlay}
          aria-pressed={playing}
          aria-label={playing ? 'Mute background music' : 'Play background music'}
          title={playing ? 'Sound On' : awaitingGesture ? 'Tap to enable sound' : 'Sound Off'}
          className={cn(
            'group relative flex size-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 sm:size-12',
            playing
              ? 'border-caramel/50 bg-cocoa/88 text-caramel shadow-[0_12px_32px_rgba(209,148,87,0.22)] hover:border-cream hover:text-cream'
              : 'border-cream/18 bg-cocoa/80 text-cream/80 shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:border-caramel hover:text-caramel',
          )}
        >
          {/* Floating editorial tooltip label on hover/focus */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-full mr-3 hidden items-center gap-2 rounded-full border border-caramel/25 bg-cocoa/95 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] whitespace-nowrap text-cream/90 uppercase opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:flex sm:translate-x-1.5"
          >
            <span className={cn('size-1.5 rounded-full', playing ? 'animate-pulse bg-caramel' : 'bg-cream/35')} />
            <span>{playing ? 'Sound On' : awaitingGesture ? 'Tap for Sound' : 'Sound Off'}</span>
          </span>

          {/* Subtle golden halo ping when awaiting first browser gesture */}
          {awaitingGesture && !playing && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-ping rounded-full border border-caramel/35 opacity-55 [animation-duration:2.6s]"
            />
          )}

          {playing ? (
            <span className="flex items-end gap-[3px]" aria-hidden="true">
              <span className="h-3 w-[2.5px] animate-[pulse_0.9s_ease-in-out_infinite] rounded-full bg-current" />
              <span className="h-4 w-[2.5px] animate-[pulse_0.65s_ease-in-out_0.15s_infinite] rounded-full bg-current" />
              <span className="h-2.5 w-[2.5px] animate-[pulse_0.8s_ease-in-out_0.3s_infinite] rounded-full bg-current" />
              <span className="sr-only">
                <Volume2 className="size-4" />
              </span>
            </span>
          ) : (
            <VolumeX className="size-4 transition-transform duration-300 group-hover:scale-110 sm:size-[18px]" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  )
}
