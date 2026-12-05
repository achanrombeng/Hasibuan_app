import { cn } from '@/lib/utils';
import { ApiProduct, SectionBgConfig } from '@/types/shop';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import React from 'react';
import { ProductCard } from '../ProductCard';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHProductShowcaseProps {
  products: ApiProduct[];
  bgConfig?: SectionBgConfig;
}

export const RHProductShowcase: React.FC<RHProductShowcaseProps> = ({
  products = [],
  bgConfig,
}) => {
  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-14 transition-colors sm:px-6 sm:py-20 md:py-28 lg:px-12',
        !isCustom && 'border-neutral-200/60 bg-white',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 mx-auto max-w-[1720px] space-y-10 sm:space-y-14">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl space-y-3 text-center"
        >
          <span
            className={cn(
              'text-[10px] font-light tracking-[0.35em] uppercase md:text-xs',
              isDark ? 'text-neutral-300' : 'text-neutral-500',
            )}
          >
            MUSEUM COLLECTION
          </span>
          <h2
            className={cn(
              'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-4xl md:text-5xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            CURATED ARCHITECTURAL PIECES
          </h2>
          <div
            className={cn(
              'mx-auto mt-4 h-[1px] w-12',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
          <p
            className={cn(
              'mx-auto max-w-xl pt-2 text-xs font-light tracking-[0.08em] uppercase sm:text-sm',
              isDark ? 'text-neutral-300' : 'text-neutral-500',
            )}
          >
            Masterworks of enduring proportion, hand-finished in our central
            Java workshops.
          </p>
        </motion.div>

        {/* Product Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08,
              },
            },
          }}
          className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8"
        >
          {products.length > 0
            ? products.slice(0, 8).map((product) => (
                <motion.div
                  key={product.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))
            : // Fallback luxury showcase items if DB has no images yet
              [
                {
                  id: 1,
                  name: 'Verona Teak Dining Chair',
                  slug: 'verona-teak-dining-chair',
                  category: { name: 'Chairs' },
                  image:
                    'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?q=80&w=1200&auto=format&fit=crop',
                },
                {
                  id: 2,
                  name: 'Riviera Rope Armchair',
                  slug: 'riviera-rope-armchair',
                  category: { name: 'Chairs' },
                  image:
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1200&auto=format&fit=crop',
                },
                {
                  id: 3,
                  name: 'Nordic Teak Slat Dining Table',
                  slug: 'nordic-teak-slat-dining-table',
                  category: { name: 'Dining Sets' },
                  image:
                    'https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=1200&auto=format&fit=crop',
                },
                {
                  id: 4,
                  name: 'Santorini Modular L-Shape Lounge Set',
                  slug: 'santorini-modular-l-shape-lounge-set',
                  category: { name: 'Corner Sets' },
                  image:
                    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1200&auto=format&fit=crop',
                },
              ].map((p) => (
                <motion.div
                  key={p.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                  className="group flex flex-col border border-neutral-200/80 bg-[#fafaf9] p-2.5 transition-all duration-300 sm:p-4"
                >
                  <div className="relative mb-2.5 aspect-square w-full overflow-hidden bg-neutral-100 sm:mb-4">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="rh-image-zoom h-full w-full object-cover object-center"
                    />
                    <div className="absolute inset-0 hidden items-center justify-center bg-black/0 transition-colors group-hover:bg-black/15 md:flex">
                      <span className="bg-white px-5 py-2.5 text-[10px] font-medium tracking-[0.25em] text-neutral-900 uppercase opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                        VIEW PIECE
                      </span>
                    </div>
                  </div>
                  <div className="mt-auto space-y-1.5">
                    <span className="block truncate text-[9px] font-light tracking-[0.16em] text-neutral-400 uppercase sm:text-[10px] sm:tracking-[0.25em]">
                      {p.category.name}
                    </span>
                    <h4 className="line-clamp-1 font-serif text-sm tracking-[0.04em] text-neutral-900 uppercase transition-colors group-hover:text-neutral-600 sm:text-base">
                      {p.name}
                    </h4>
                    <p className="line-clamp-1 text-[10px] font-light tracking-wide text-neutral-500 sm:text-[11px]">
                      Certified Indonesian Teak & Hand-Woven
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-1 text-[9px] tracking-[0.08em] text-neutral-800 sm:text-[11px] sm:tracking-wider">
                      <span className="font-medium">TRADE PRICING</span>
                      <span className="text-[9px] text-neutral-400 sm:text-[10px]">
                        INQUIRE
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
        </motion.div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="pt-6 text-center"
        >
          <Link
            href="/shop/products"
            className="inline-block border border-neutral-900 px-6 py-3.5 text-[10px] font-medium tracking-[0.18em] text-neutral-900 uppercase transition-all duration-300 hover:bg-neutral-900 hover:text-white sm:px-10 sm:text-[11px] sm:tracking-[0.28em]"
          >
            EXPLORE COMPLETE CATALOG
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
