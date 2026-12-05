import { cn } from '@/lib/utils';
import { SectionBgConfig } from '@/types/shop';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHInteriorDesignSectionProps {
  bgConfig?: SectionBgConfig;
}

export const RHInteriorDesignSection: React.FC<
  RHInteriorDesignSectionProps
> = ({ bgConfig }) => {
  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig, true); // defaults to dark theme

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-5 py-16 transition-colors sm:px-12 sm:py-24 md:py-36 lg:px-20',
        !isCustom && 'border-neutral-800 bg-[#161616] text-white',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      {/* Default Background Architectural Atmosphere (only if type is default) */}
      {!isCustom && (
        <div className="absolute inset-0 z-0 opacity-25">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2400&auto=format&fit=crop"
            alt="Interior Design Studio Background"
            className="h-full w-full object-cover object-center grayscale filter"
          />
          <div className="absolute inset-0 bg-neutral-950/85" />
        </div>
      )}

      {/* Custom Image Overlay */}
      <SectionBgOverlay config={bgConfig} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-4xl space-y-8 text-center"
      >
        <div className="space-y-4">
          <span
            className={cn(
              'block text-[10px] font-light tracking-[0.4em] uppercase md:text-xs',
              isDark ? 'text-neutral-400' : 'text-neutral-500',
            )}
          >
            ATELIER & TRADE SERVICES
          </span>
          <h2
            className={cn(
              'font-serif text-2xl leading-tight font-light tracking-[0.05em] uppercase sm:text-5xl sm:tracking-[0.08em] md:text-6xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            HASIBUAN INTERIOR DESIGN & ARCHITECTURE
          </h2>
          <div
            className={cn(
              'mx-auto my-6 h-[1px] w-14',
              isDark ? 'bg-neutral-600' : 'bg-neutral-300',
            )}
          />
          <p
            className={cn(
              'mx-auto max-w-2xl font-serif text-lg font-light italic sm:text-2xl',
              isDark ? 'text-neutral-300' : 'text-neutral-700',
            )}
          >
            "Our interior designers and artisans will collaborate to reimagine
            your space."
          </p>
        </div>

        <p
          className={cn(
            'mx-auto max-w-2xl text-xs leading-relaxed font-light tracking-[0.06em] sm:text-sm md:text-base',
            isDark ? 'text-neutral-400' : 'text-neutral-600',
          )}
        >
          From concept sketches to custom joinery and white-glove delivery, our
          dedicated design studio assists private homeowners, architects, and
          luxury hospitality developments across the globe.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center justify-center gap-4 pt-4 sm:flex-row sm:gap-6"
        >
          <Link
            href="/shop/custom-order"
            className={cn(
              'w-full border px-5 py-3.5 text-[10px] font-medium tracking-[0.18em] uppercase transition-colors sm:w-auto sm:px-9 sm:text-[11px] sm:tracking-[0.28em]',
              isDark
                ? 'border-white bg-white text-black hover:bg-neutral-200'
                : 'border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800',
            )}
          >
            REQUEST A DESIGN CONSULTATION
          </Link>
          <Link
            href="/shop/dealer"
            className={cn(
              'w-full border px-5 py-3.5 text-[10px] font-light tracking-[0.18em] uppercase transition-colors sm:w-auto sm:px-9 sm:text-[11px] sm:tracking-[0.28em]',
              isDark
                ? 'border-neutral-600 text-neutral-200 hover:border-white hover:text-white'
                : 'border-neutral-400 text-neutral-800 hover:border-neutral-900 hover:text-neutral-900',
            )}
          >
            APPLY FOR TRADE PROGRAM
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
};
