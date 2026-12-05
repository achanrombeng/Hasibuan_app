import { cn } from '@/lib/utils';
import { CraftsmanshipSettings, SectionBgConfig } from '@/types/shop';
import { motion } from 'framer-motion';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHCraftsmanshipSectionProps {
  settings?: CraftsmanshipSettings;
  bgConfig?: SectionBgConfig;
}

export const RHCraftsmanshipSection: React.FC<RHCraftsmanshipSectionProps> = ({
  settings,
  bgConfig,
}) => {
  const title1 = settings?.title_1 || 'HANDCRAFTED ALL-WEATHER WEAVING';
  const desc1 =
    settings?.desc_1 ||
    'Traditional hand-weaving techniques passed through generations of master artisans form the soul of our furniture. Woven over rust-proof aluminum frameworks, each strand is engineered to withstand tropical rain, UV exposure, and coastal breezes while offering enduring tactile warmth.';

  const title2 = settings?.title_2 || 'GRADE-A CERTIFIED SUSTAINABLE TEAK';
  const desc2 =
    settings?.desc_2 ||
    'Sourced exclusively from responsibly managed Indonesian plantations, our premium teak wood is rich in natural protective oils. It offers supreme structural density and resilience against weather elements, gracefully aging into an iconic silvery-grey patina over decades.';

  const craftImage =
    Array.isArray(settings?.images_1) && settings.images_1.length > 0
      ? settings.images_1[0]
      : 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1600&auto=format&fit=crop';

  const woodImage =
    Array.isArray(settings?.images_2) && settings.images_2.length > 0
      ? settings.images_2[0]
      : 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1600&auto=format&fit=crop';

  const row1Visible = settings?.row_1_visible ?? true;
  const row2Visible = settings?.row_2_visible ?? true;

  if (!row1Visible && !row2Visible) {
    return null;
  }

  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-14 transition-colors sm:px-6 sm:py-20 md:py-32 lg:px-20',
        !isCustom && 'border-neutral-200/60 bg-[#fcfcfb]',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 mx-auto max-w-[1720px] space-y-12 sm:space-y-20 md:space-y-32">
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
            MATERIAL PROVENANCE
          </span>
          <h2
            className={cn(
              'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-4xl md:text-5xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            THE ART OF MASTER CRAFTSMANSHIP
          </h2>
          <div
            className={cn(
              'mx-auto mt-4 h-[1px] w-12',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
        </motion.div>

        {/* Feature 1: Teak Wood (Row 2 in Admin Settings) */}
        {row2Visible && (
          <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden bg-neutral-100 lg:col-span-7"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={woodImage}
                  alt="Teak Hardwoods"
                  className="rh-image-zoom h-full w-full object-cover object-center"
                />
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 text-center sm:space-y-6 lg:col-span-5 lg:text-left"
            >
              <span
                className={cn(
                  'block text-[10px] font-light tracking-[0.3em] uppercase',
                  isDark ? 'text-neutral-400' : 'text-neutral-500',
                )}
              >
                INDONESIAN TIMBER
              </span>
              <h3
                className={cn(
                  'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-3xl md:text-4xl',
                  isDark ? 'text-white' : 'text-neutral-900',
                )}
              >
                {title2}
              </h3>
              <div
                className={cn(
                  'mx-auto h-[1px] w-10 lg:mx-0',
                  isDark ? 'bg-neutral-500' : 'bg-neutral-400',
                )}
              />
              <p
                className={cn(
                  'text-xs leading-relaxed font-light tracking-wide sm:text-sm',
                  isDark ? 'text-neutral-200' : 'text-neutral-600',
                )}
              >
                {desc2}
              </p>
            </motion.div>
          </div>
        )}

        {/* Feature 2: Hand Weaving (Row 1 in Admin Settings) */}
        {row1Visible && (
          <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="order-2 space-y-4 text-center sm:space-y-6 lg:order-1 lg:col-span-5 lg:text-left"
            >
              <span
                className={cn(
                  'block text-[10px] font-light tracking-[0.3em] uppercase',
                  isDark ? 'text-neutral-400' : 'text-neutral-500',
                )}
              >
                ARTISAN WEAVING
              </span>
              <h3
                className={cn(
                  'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-3xl md:text-4xl',
                  isDark ? 'text-white' : 'text-neutral-900',
                )}
              >
                {title1}
              </h3>
              <div
                className={cn(
                  'mx-auto h-[1px] w-10 lg:mx-0',
                  isDark ? 'bg-neutral-500' : 'bg-neutral-400',
                )}
              />
              <p
                className={cn(
                  'text-xs leading-relaxed font-light tracking-wide sm:text-sm',
                  isDark ? 'text-neutral-200' : 'text-neutral-600',
                )}
              >
                {desc1}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="order-1 overflow-hidden bg-neutral-100 lg:order-2 lg:col-span-7"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={craftImage}
                  alt="Handcrafted Weaving"
                  className="rh-image-zoom h-full w-full object-cover object-center"
                />
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
};
