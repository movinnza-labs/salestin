import { BrandSeal } from '@/components/ui/BrandSeal'
import { CMSImage } from '@/components/ui/CMSImage'
import { CMSLink } from '@/components/ui/CMSLink'
import { LOGO_PATH } from '@/components/ui/logoPath'
import type { EditorialHeroBlock, EditorialHeroSlide } from '@/content/types'

import { EditorialHeroSlider } from './EditorialHeroSlider'

function SlideCopy({ slide, first }: { slide: EditorialHeroSlide; first: boolean }) {
  const Heading = first ? 'h1' : 'h2'
  return (
    <>
      {slide.eyebrow && (
        <p className="eyebrow flex items-center gap-3">
          <span className="h-px w-10 bg-gold-500" aria-hidden />
          {slide.eyebrow}
        </p>
      )}
      <Heading className="mt-5 font-display text-[clamp(2.875rem,calc(5vw_+_10px),5.25rem)] leading-[1] font-light tracking-[-0.01em] text-ink">
        {slide.heading}
        {slide.headingAccent && <em className="mt-2 block font-normal text-plum-600">{slide.headingAccent}</em>}
      </Heading>
      {slide.text && <p className="mt-6 max-w-md text-base leading-relaxed text-ink-soft sm:text-lg">{slide.text}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <CMSLink link={slide.primaryCta} variant="dark" arrow className="px-7 py-3.5" />
        <CMSLink link={slide.secondaryCta} variant="text" className="border-b border-gold-500 pb-1! hover:no-underline" />
      </div>
    </>
  )
}

function SlideMedia({ slide, first }: { slide: EditorialHeroSlide; first: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-[440px] lg:mr-0">
      {/* offset outline arch */}
      <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full border border-gold-300 sm:translate-x-6 sm:translate-y-6" aria-hidden />
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-lavender-100 shadow-lift">
        <CMSImage
          media={slide.image}
          fill
          priority={first}
          sizes="(min-width: 1024px) 440px, 90vw"
          objectPosition={slide.imagePosition ?? undefined}
        />
      </div>

      {slide.detailImage && (
        <figure className="absolute bottom-8 left-2 w-28 sm:-left-12 sm:w-36">
          <div className="relative aspect-square overflow-hidden rounded-full bg-white shadow-lift ring-[6px] ring-cream">
            <CMSImage media={slide.detailImage} fill sizes="144px" />
          </div>
          {slide.detailCaption && (
            <figcaption className="relative left-1/2 mt-3 w-max -translate-x-1/2 rounded-full bg-cream/90 px-3 py-0.5 text-center whitespace-nowrap font-display text-base text-ink italic backdrop-blur-sm sm:text-lg">
              {slide.detailCaption}
            </figcaption>
          )}
        </figure>
      )}

      <BrandSeal className="absolute -top-6 -right-2 size-24 bg-cream/80 text-plum-700 backdrop-blur sm:-right-8 sm:size-28" />
    </div>
  )
}

export function EditorialHero(block: EditorialHeroBlock) {
  const { slides: blockSlides, sideLabel, heading, image } = block
  // A hero without `slides` is shown as a single, static slide.
  const slides: EditorialHeroSlide[] = blockSlides?.length
    ? blockSlides
    : heading && image
      ? [{ ...block, heading, image }]
      : []
  if (!slides.length) return null

  return (
    <section className="relative isolate overflow-hidden bg-cream">
      {/* oversized leaf mark from the logo as a watermark */}
      <svg
        viewBox="868 47 278 143"
        aria-hidden
        className="absolute -top-16 -right-40 -z-10 w-[900px] max-w-none fill-plum-600/[0.05] lg:-right-24"
      >
        <path fillRule="evenodd" d={LOGO_PATH} />
      </svg>

      {sideLabel && (
        <p
          aria-hidden
          className="absolute top-1/2 left-5 hidden -translate-y-1/2 rotate-180 text-[11px] tracking-[0.5em] text-muted uppercase [writing-mode:vertical-rl] xl:block"
        >
          {sideLabel}
        </p>
      )}

      <div className="container-x py-12 sm:py-16 lg:py-20">
        {slides.length === 1 ? (
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="animate-fade-up lg:col-span-6">
              <SlideCopy slide={slides[0]} first />
            </div>
            <div className="lg:col-span-6 xl:col-span-5 xl:col-start-8">
              <SlideMedia slide={slides[0]} first />
            </div>
          </div>
        ) : (
          <EditorialHeroSlider
            slides={slides.map((s, i) => ({
              id: s.id ?? String(i),
              label: s.eyebrow || s.heading,
              copy: <SlideCopy slide={s} first={i === 0} />,
              media: <SlideMedia slide={s} first={i === 0} />,
            }))}
          />
        )}
      </div>
    </section>
  )
}
