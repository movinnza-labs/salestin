'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/cn'

export type EditorialSlide = { id: string; label: string; copy: ReactNode; media: ReactNode }

const INTERVAL = 5000

/**
 * Cross-fades the editorial hero through its slides. All slides share one grid cell, so the hero keeps
 * the height of the tallest slide and nothing below it jumps. Always auto-plays (the client asked for a
 * continuously scrolling banner); arrows on the left and right, swipe on touch screens. Using an arrow
 * or swiping restarts the timer.
 */
export function EditorialHeroSlider({ slides }: { slides: EditorialSlide[] }) {
  const [index, setIndex] = useState(0)
  const touchX = useRef<number | null>(null)
  const count = slides.length
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count])

  useEffect(() => {
    if (count < 2) return
    const t = window.setTimeout(() => go(index + 1), INTERVAL)
    return () => window.clearTimeout(t)
  }, [index, count, go])

  const layer = (i: number) =>
    cn(
      'col-start-1 row-start-1 transition-opacity duration-700 ease-out',
      i === index ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
    )

  return (
    <div
      className="relative"
      aria-roledescription="carousel"
      aria-label="Featured treatments"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1)
        if (e.key === 'ArrowLeft') go(index - 1)
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1))
      }}
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8 lg:px-32 xl:px-40">
        <div className="grid lg:col-span-6 xl:col-span-7">
          {slides.map((s, i) => (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${s.label}`}
              aria-hidden={i !== index}
              inert={i !== index}
              className={cn(layer(i), 'self-center', i === index && 'animate-fade-up')}
            >
              {s.copy}
            </div>
          ))}
        </div>
        <div className="relative lg:col-span-6 xl:col-span-5 xl:col-start-8">
          <div className="grid" aria-hidden>
            {slides.map((s, i) => (
              <div key={s.id} className={layer(i)}>
                {s.media}
              </div>
            ))}
          </div>
          {count > 1 && (
            <>
              {/* mobile/tablet: arrows on the left and right of the image */}
              <Arrow dir="prev" onClick={() => go(index - 1)} className="top-1/2 left-5 z-20 -translate-y-1/2 lg:hidden" />
              <Arrow dir="next" onClick={() => go(index + 1)} className="top-1/2 right-5 z-20 -translate-y-1/2 lg:hidden" />
            </>
          )}
        </div>
      </div>

      {count > 1 && (
        <>
          {/* desktop: arrows on the far left and right of the hero */}
          <Arrow dir="prev" onClick={() => go(index - 1)} className="top-1/2 left-4 hidden -translate-y-1/2 lg:grid xl:left-6 2xl:-left-8" />
          <Arrow dir="next" onClick={() => go(index + 1)} className="top-1/2 right-4 hidden -translate-y-1/2 lg:grid xl:right-6 2xl:-right-8" />
        </>
      )}
    </div>
  )
}

function Arrow({ dir, onClick, className }: { dir: 'prev' | 'next'; onClick: () => void; className?: string }) {
  const Icon = dir === 'prev' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'absolute grid size-11 place-items-center rounded-full border border-ink/15 bg-cream/85 text-ink shadow-sm backdrop-blur transition hover:border-ink hover:bg-ink hover:text-cream',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
      <span className="sr-only">{dir === 'prev' ? 'Previous slide' : 'Next slide'}</span>
    </button>
  )
}
