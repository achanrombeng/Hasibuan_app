import { cn } from '@/lib/utils';
import { ApiCategory, GallerySettings, SectionBgConfig } from '@/types/shop';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import React from 'react';
import { getSectionBgStyles, isDarkTheme, SectionBgOverlay } from './sectionBgHelper';

interface CategoryCuratedMeta {
  subtitle: string;
  desc?: string;
  cta: string;
  image: string;
}

const CATEGORY_CURATED_DATA: Record<string, CategoryCuratedMeta> = {
  'dining-sets': {
    subtitle: 'PRECISION SOLID WOOD',
    desc: 'Clean rectilinear proportions crafted from certified Indonesian teak with mortise and tenon joinery.',
    cta: 'DISCOVER DINING',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=1600&auto=format&fit=crop',
  },
  'corner-sets': {
    subtitle: 'DEEP SEATING & MODULAR',
    desc: 'Low-profile silhouettes and expansive architectural proportions engineered for effortless outdoor repose.',
    cta: 'DISCOVER SEATING',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1600&auto=format&fit=crop',
  },
  'sun-loungers': {
    subtitle: 'RESORT & POOLSIDE',
    desc: 'Sculpted daybeds and loungers designed for coastal serenity and weather-defying endurance.',
    cta: 'VIEW SUNBEDS',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop',
  },
  'natural-rattan': {
    subtitle: 'HAND-WOVEN TEXTURE',
    desc: 'Artisanal woven fibers blending traditional Indonesian heritage with contemporary minimalist poise.',
    cta: 'VIEW RATTAN',
    image: 'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?q=80&w=1200&auto=format&fit=crop',
  },
  'bar-sets': {
    subtitle: 'ENTERTAINING & BAR',
    desc: 'Elevated bar tables and stools crafted for twilight gatherings and alfresco hospitality.',
    cta: 'VIEW BAR SETS',
    image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1200&auto=format&fit=crop',
  },
  chairs: {
    subtitle: 'ERGONOMIC MASTERPIECE',
    desc: 'Individual seating embodying pure geometry, organic teak curves, and precision joinery.',
    cta: 'EXPLORE CHAIRS',
    image: 'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?q=80&w=1600&auto=format&fit=crop',
  },
  tables: {
    subtitle: 'SOLID TEAK MONOLITH',
    desc: 'Monumental dining and accent surfaces defined by continuous grain and timeless solidity.',
    cta: 'EXPLORE TABLES',
    image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=1600&auto=format&fit=crop',
  },
  collections: {
    subtitle: 'ARCHITECTURAL SUITES',
    desc: 'Complete living ensembles harmonized in scale, material palette, and enduring visual weight.',
    cta: 'VIEW COLLECTIONS',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
  },
  'comfort-products': {
    subtitle: 'RESORT COMFORT',
    desc: 'Luxurious quick-dry cushions and ergonomic accessories for supreme relaxation.',
    cta: 'DISCOVER COMFORT',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1600&auto=format&fit=crop',
  },
  accessories: {
    subtitle: 'CURATED APPOINTMENTS',
    desc: 'Bespoke woven trays, planters, and accents completing the architectural outdoor sanctuary.',
    cta: 'VIEW ACCESSORIES',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1600&auto=format&fit=crop',
  },
  flooring: {
    subtitle: 'SUSTAINABLE DECKING',
    desc: 'Interlocking premium Indonesian teak tiles transforming terraces into warm barefoot sanctuaries.',
    cta: 'EXPLORE FLOORING',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop',
  },
};

function getCategoryDetails(cat: ApiCategory) {
  const slug = (cat.slug || '').toLowerCase();
  const curated = CATEGORY_CURATED_DATA[slug];

  const image =
    cat.image_url ||
    curated?.image ||
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1600&auto=format&fit=crop';

  const subtitle =
    curated?.subtitle ||
    (cat.products_count
      ? `${cat.products_count} ARCHITECTURAL PIECES`
      : 'MASTER TEAK & WEAVE');

  const desc =
    cat.description ||
    curated?.desc ||
    'Clean rectilinear proportions crafted from certified Indonesian teak with time-honored artisanal joinery.';

  const cta = curated?.cta || `EXPLORE ${cat.name.toUpperCase()}`;
  const link = `/shop/products?filter[category]=${cat.slug || cat.id}`;

  return { image, subtitle, desc, cta, link };
}

interface RHGallerySectionProps {
  categories?: ApiCategory[];
  bgConfig?: SectionBgConfig;
  gallerySettings?: GallerySettings;
}

export const RHGallerySection: React.FC<RHGallerySectionProps> = ({
  categories = [],
  bgConfig,
  gallerySettings,
}) => {
  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  const sectionBadge = gallerySettings?.badge || 'HASIBUAN DESIGN';
  const sectionTitle =
    gallerySettings?.title || 'ARCHITECTURAL PROPORTION & LIVING';

  const featuredImage =
    gallerySettings?.featured_image ||
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2400&auto=format&fit=crop';
  const featuredBadge =
    gallerySettings?.featured_badge || 'SIGNATURE COLLECTION';
  const featuredTitle =
    gallerySettings?.featured_title || 'THE MONACO OUTDOOR SUITE';
  const featuredDesc =
    gallerySettings?.featured_desc ||
    'Sculptural teak framework paired with weather-resistant quick-dry foam and Italian all-weather textiles.';
  const featuredCtaText =
    gallerySettings?.featured_cta_text || 'EXPLORE COLLECTION';
  const featuredCtaLink =
    gallerySettings?.featured_cta_link ||
    '/shop/products?filter[category]=collections';

  const topTwo = categories.slice(0, 2);
  const remaining = categories.slice(2);

  return (
    <section
      className={cn(
        'w-full py-16 md:py-28 px-4 sm:px-6 lg:px-12 border-b transition-colors relative overflow-hidden',
        !isCustom && 'bg-[#fcfcfb] border-neutral-200/60',
        isCustom && isDark && 'text-white border-white/10',
        isCustom && !isDark && 'text-neutral-900 border-neutral-200/60',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 max-w-[1720px] mx-auto space-y-16 md:space-y-24">
        {/* Section Header - Architectural Vitruvian Quote / Title */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-3"
        >
          <span
            className={cn(
              'text-[10px] md:text-xs tracking-[0.35em] uppercase font-light',
              isDark ? 'text-neutral-300' : 'text-neutral-500',
            )}
          >
            {sectionBadge}
          </span>
          <h2
            className={cn(
              'font-serif text-2xl sm:text-4xl md:text-5xl font-light tracking-[0.06em] uppercase',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            {sectionTitle}
          </h2>
          <div
            className={cn(
              'w-12 h-[1px] mx-auto mt-4',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
        </motion.div>

        {/* 1. Grand Full-Width Architectural Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 35, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative group overflow-hidden bg-neutral-950"
        >
          <div className="relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden">
            <img
              src={featuredImage}
              alt={featuredTitle}
              className="w-full h-full object-cover object-center filter brightness-[0.88] rh-image-zoom"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
          </div>

          <div className="absolute bottom-6 md:bottom-14 left-6 md:left-14 right-6 md:right-14 text-white flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-[10px] md:text-xs tracking-[0.3em] uppercase text-neutral-300 font-light">
                {featuredBadge}
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl md:text-5xl font-light tracking-[0.08em] uppercase">
                {featuredTitle}
              </h3>
              {featuredDesc && (
                <p className="text-xs sm:text-sm tracking-[0.1em] text-neutral-200/90 font-light max-w-xl hidden sm:block">
                  {featuredDesc}
                </p>
              )}
            </div>
            {featuredCtaText && (
              <Link
                href={featuredCtaLink}
                className="self-start md:self-end px-7 py-3 border border-white text-white text-[11px] tracking-[0.25em] uppercase font-medium hover:bg-white hover:text-black transition-all duration-300 shrink-0"
              >
                {featuredCtaText}
              </Link>
            )}
          </div>
        </motion.div>

        {/* 2. Symmetrical Vitruvian Dual Showcase (Top Categories) */}
        {topTwo.length > 0 && (
          <div
            className={cn(
              'grid gap-8 md:gap-10',
              topTwo.length === 1
                ? 'grid-cols-1 max-w-2xl mx-auto'
                : 'grid-cols-1 lg:grid-cols-2',
            )}
          >
            {topTwo.map((cat, idx) => {
              const details = getCategoryDetails(cat);
              return (
                <motion.div
                  key={cat.id || cat.slug || idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{
                    duration: 0.8,
                    delay: idx * 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex flex-col bg-white border border-neutral-200/70 p-6 md:p-8"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100 mb-6">
                    <img
                      src={details.image}
                      alt={cat.name}
                      className="w-full h-full object-cover object-center rh-image-zoom"
                    />
                  </div>
                  <div className="text-center space-y-2.5 mt-auto">
                    <span className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 font-light">
                      {details.subtitle}
                    </span>
                    <h4 className="font-serif text-2xl md:text-3xl font-light tracking-[0.08em] uppercase text-neutral-900">
                      {cat.name}
                    </h4>
                    {details.desc && (
                      <p className="text-xs text-neutral-600 tracking-wide font-light max-w-md mx-auto line-clamp-2">
                        {details.desc}
                      </p>
                    )}
                    <div className="pt-3">
                      <Link
                        href={details.link}
                        className="inline-block text-[11px] tracking-[0.28em] uppercase font-medium text-neutral-900 border-b border-neutral-900 pb-1 hover:text-neutral-500 hover:border-neutral-500 transition-colors"
                      >
                        {details.cta}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* 3. Curated Architectural Grid (Remaining Categories) */}
        {remaining.length > 0 && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.12,
                },
              },
            }}
            className={cn(
              'grid gap-6 md:gap-8',
              remaining.length === 1 && 'grid-cols-1 max-w-md mx-auto',
              remaining.length === 2 && 'grid-cols-1 sm:grid-cols-2',
              remaining.length >= 3 &&
                'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
            )}
          >
            {remaining.map((cat, idx) => {
              const details = getCategoryDetails(cat);
              return (
                <motion.div
                  key={cat.id || cat.slug || idx}
                  variants={{
                    hidden: { opacity: 0, y: 25 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  className="group bg-white border border-neutral-200/70 p-5 flex flex-col"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 mb-4">
                    <img
                      src={details.image}
                      alt={cat.name}
                      className="w-full h-full object-cover rh-image-zoom"
                    />
                  </div>
                  <div className="text-center space-y-2 mt-auto">
                    <span className="text-[10px] tracking-[0.25em] uppercase text-neutral-400 font-light">
                      {details.subtitle}
                    </span>
                    <h5 className="font-serif text-xl tracking-[0.08em] uppercase text-neutral-900">
                      {cat.name}
                    </h5>
                    <Link
                      href={details.link}
                      className="inline-block text-[10px] tracking-[0.25em] uppercase text-neutral-900 border-b border-neutral-900 pb-0.5 hover:opacity-60 transition-opacity"
                    >
                      {details.cta}
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
};
