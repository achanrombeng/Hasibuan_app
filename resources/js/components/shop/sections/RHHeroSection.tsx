import {
  CarouselBannerSlide,
  HeroSettings,
  SectionBgConfig,
} from '@/types/shop';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  mediaType?: 'image' | 'video';
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  onSecondaryClick?: () => void;
}

interface RHHeroSectionProps {
  banners?: CarouselBannerSlide[];
  heroSettings?: HeroSettings;
  onOpenCatalog?: () => void;
  bgConfig?: SectionBgConfig;
}

export const RHHeroSection: React.FC<RHHeroSectionProps> = ({
  banners,
  heroSettings,
  onOpenCatalog,
  bgConfig,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Default curated Hasibuan Lookbook slides
  const defaultSlides: HeroSlide[] = [
    {
      id: 'outdoor-architectural',
      tag: 'HASIBUAN OUTDOOR 2026',
      title: 'THE ARCHITECTURAL TEAK & ROPE COLLECTION',
      subtitle:
        'Vitruvian Balance, Enduring Proportion & Master Craftsmanship from Jepara',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2400&auto=format&fit=crop',
      primaryCtaText: 'EXPLORE THE COLLECTION',
      primaryCtaHref: '/shop/products?filter[category]=collections',
    },
    {
      id: 'contemporary-living',
      tag: 'HASIBUAN CONTEMPORARY',
      title: 'CONTEMPORARY LIVING & SCULPTURAL LOUNGE',
      subtitle:
        'Monumental Scale, Pure Forms and Natural Sustained Teak Hardwoods',
      image:
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2400&auto=format&fit=crop',
      primaryCtaText: 'EXPLORE LIVING',
      primaryCtaHref: '/shop/products?filter[category]=chairs',
      secondaryCtaText: 'DESIGN SERVICES',
      secondaryCtaHref: '/shop/custom-order',
    },
    {
      id: 'sculptural-dining',
      tag: 'HASIBUAN INTERIORS',
      title: 'SCULPTURAL DINING & ARTISAN PROPORTIONS',
      subtitle:
        'Precision Crafted Solid Teak, Hand-Woven Fibers and Architectural Symmetry',
      image:
        'https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=2400&auto=format&fit=crop',
      primaryCtaText: 'EXPLORE DINING',
      primaryCtaHref: '/shop/products?filter[category]=dining-sets',
      secondaryCtaText: 'TRADE & ARCHITECTURE',
      secondaryCtaHref: '/shop/dealer',
    },
    {
      id: 'resort-poolside',
      tag: 'HASIBUAN RESORT & SUN',
      title: 'THE RESORT & POOLSIDE COLLECTION',
      subtitle:
        'Sculptural Sunbeds, Daybeds and Architectural Furnishings Built for the Elements',
      image:
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2400&auto=format&fit=crop',
      primaryCtaText: 'VIEW SUN LOUNGERS',
      primaryCtaHref: '/shop/products?filter[category]=sun-loungers',
    },
  ];

  // If banners are uploaded from Admin Settings, construct slides from them
  let resolvedSlides: HeroSlide[] = [];

  if (banners && banners.length > 0) {
    resolvedSlides = banners.map((b, idx) => ({
      id: b.id || `banner-${idx}`,
      tag: 'HASIBUAN COLLECTION',
      title:
        (b as any).title ||
        (idx === 0 && heroSettings?.title
          ? `${heroSettings.title} ${heroSettings.title_highlight || ''}`.trim()
          : 'ARCHITECTURAL FURNITURE & LIVING'),
      subtitle:
        (b as any).subtitle ||
        (idx === 0 && heroSettings?.description
          ? heroSettings.description
          : 'Vitruvian Proportion & Master Craftsmanship'),
      image: b.image_url,
      mediaType: b.media_type || 'image',
      primaryCtaText: (b as any).cta_text || 'EXPLORE COLLECTION',
      primaryCtaHref: b.link || '/shop/products',
    }));
  } else if (
    heroSettings &&
    heroSettings.image_main &&
    heroSettings.image_main !== '/images/placeholder-hero.svg'
  ) {
    // If admin set hero image and custom text
    resolvedSlides = [
      {
        id: 'admin-hero',
        tag: heroSettings.badge || 'HASIBUAN CURATION',
        title:
          `${heroSettings.title} ${heroSettings.title_highlight || ''}`.trim(),
        subtitle:
          heroSettings.description || 'Pure Forms and Natural Materials',
        image: heroSettings.image_main,
        mediaType: heroSettings.media_type,
        primaryCtaText: 'EXPLORE COLLECTION',
        primaryCtaHref: '/shop/products',
      },
      ...defaultSlides.slice(1),
    ];
  } else {
    resolvedSlides = defaultSlides;
  }

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % resolvedSlides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [isPaused, resolvedSlides.length]);

  const slide = resolvedSlides[currentSlide] || resolvedSlides[0];

  return (
    <section
      className="relative h-[82svh] max-h-[960px] min-h-[540px] w-full overflow-hidden bg-black select-none sm:h-[88vh] sm:min-h-[620px]"
      style={
        bgConfig?.type === 'color' && bgConfig.color
          ? { backgroundColor: bgConfig.color }
          : undefined
      }
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Custom Background Image if specified */}
      {bgConfig?.type === 'image' && bgConfig.image && (
        <div
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${bgConfig.image}")` }}
        >
          <div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: (bgConfig.overlay ?? 40) / 100 }}
          />
        </div>
      )}

      {/* Background Images / Media with Crossfade */}
      {!(bgConfig?.type === 'image' && bgConfig.image) && (
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-0"
          >
            {slide.mediaType === 'video' ? (
              <video
                src={slide.image}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover object-center brightness-[0.78] filter"
              />
            ) : (
              <img
                src={slide.image}
                alt={slide.title}
                className="h-full w-full object-cover object-center brightness-[0.78] filter"
              />
            )}
            {/* Subtle gradient vignette for architectural depth */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/45" />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Symmetrical Monumental Overlay Content */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-end px-5 pb-20 text-center text-white sm:px-6 sm:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id + '-content'}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex max-w-4xl flex-col items-center"
          >
            {/* Architectural Category Tag */}
            <span className="mb-2.5 text-[10px] font-light tracking-[0.25em] text-neutral-300 uppercase sm:mb-3 sm:text-[11px] sm:tracking-[0.35em] md:mb-4 md:text-xs">
              {slide.tag}
            </span>

            {/* Monumental Headline in Serif */}
            <h1 className="mb-3 max-w-4xl font-serif text-2xl leading-[1.12] font-normal tracking-[0.05em] text-white uppercase drop-shadow-sm sm:mb-4 sm:text-5xl sm:leading-[1.08] sm:tracking-[0.08em] md:mb-6 md:text-6xl lg:text-7xl">
              {slide.title}
            </h1>

            {/* Subtle Subtitle */}
            <p className="mb-6 max-w-2xl font-sans text-xs font-light tracking-[0.1em] text-neutral-200/90 uppercase sm:mb-8 sm:text-sm sm:tracking-[0.14em] md:mb-10 md:text-base">
              {slide.subtitle}
            </p>

            {/* Sharp Architectural CTA Buttons */}
            <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-6">
              <Link
                href={slide.primaryCtaHref}
                className="inline-flex w-full max-w-xs items-center justify-center border border-white bg-black/30 px-6 py-3 text-[10px] font-medium tracking-[0.2em] text-white uppercase backdrop-blur-xs transition-all duration-300 hover:bg-white hover:text-black sm:w-auto sm:max-w-none sm:px-8 sm:py-3.5 sm:text-[11px] sm:tracking-[0.28em] md:text-xs"
              >
                {slide.primaryCtaText}
              </Link>

              {slide.secondaryCtaText && slide.onSecondaryClick ? (
                <button
                  type="button"
                  onClick={slide.onSecondaryClick}
                  className="inline-flex w-full max-w-xs cursor-pointer items-center justify-center border border-white/60 px-6 py-3 text-[10px] font-light tracking-[0.2em] text-white/90 uppercase transition-all duration-300 hover:border-white hover:bg-white/10 hover:text-white sm:w-auto sm:max-w-none sm:px-8 sm:py-3.5 sm:text-[11px] sm:tracking-[0.28em] md:text-xs"
                >
                  {slide.secondaryCtaText}
                </button>
              ) : slide.secondaryCtaText && slide.secondaryCtaHref ? (
                <Link
                  href={slide.secondaryCtaHref}
                  className="inline-flex w-full max-w-xs items-center justify-center border border-white/60 px-6 py-3 text-[10px] font-light tracking-[0.2em] text-white/90 uppercase transition-all duration-300 hover:border-white hover:bg-white/10 hover:text-white sm:w-auto sm:max-w-none sm:px-8 sm:py-3.5 sm:text-[11px] sm:tracking-[0.28em] md:text-xs"
                >
                  {slide.secondaryCtaText}
                </Link>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Minimalist Lookbook Slide Navigation / Indicators */}
        <div className="pointer-events-none absolute right-0 bottom-5 left-0 flex items-center justify-between px-5 sm:bottom-6 sm:px-8 md:bottom-8">
          {/* Slide Numbers */}
          <div className="pointer-events-auto font-mono text-[10px] font-light tracking-[0.2em] text-neutral-400 sm:text-[11px] sm:tracking-[0.3em]">
            0{currentSlide + 1} &nbsp;/&nbsp; 0{resolvedSlides.length}
          </div>

          {/* Minimalist Progress Indicators */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {resolvedSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className="group cursor-pointer px-1 py-2 focus:outline-none"
              >
                <div
                  className={`h-[1.5px] transition-all duration-500 ${
                    idx === currentSlide
                      ? 'w-6 bg-white sm:w-10'
                      : 'w-3 bg-white/30 group-hover:bg-white/60 sm:w-4'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Subtle Arrows */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() =>
                setCurrentSlide(
                  (prev) =>
                    (prev - 1 + resolvedSlides.length) % resolvedSlides.length,
                )
              }
              aria-label="Previous slide"
              className="cursor-pointer p-1.5 text-white/60 transition-colors hover:text-white"
            >
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() =>
                setCurrentSlide((prev) => (prev + 1) % resolvedSlides.length)
              }
              aria-label="Next slide"
              className="cursor-pointer p-1.5 text-white/60 transition-colors hover:text-white"
            >
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
