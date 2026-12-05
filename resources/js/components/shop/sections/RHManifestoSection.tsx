import { cn } from '@/lib/utils';
import { ManifestoSettings, SectionBgConfig } from '@/types/shop';
import { motion } from 'framer-motion';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHManifestoSectionProps {
  bgConfig?: SectionBgConfig;
  manifestoSettings?: ManifestoSettings;
}

export const RHManifestoSection: React.FC<RHManifestoSectionProps> = ({
  bgConfig,
  manifestoSettings,
}) => {
  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  const badge = manifestoSettings?.badge || 'THE VITRUVIAN PRINCIPLES';
  const title =
    manifestoSettings?.title ||
    '“There are pieces that furnish a space, and pieces that define it.”';
  const description =
    manifestoSettings?.description ||
    'Balance, Symmetry and Perfect Proportion. We curate collections conceived by master designers and brought to life by generational artisans in central Java.';

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-5 py-14 text-center transition-colors sm:px-12 sm:py-20 md:py-32',
        !isCustom && 'border-neutral-200/80 bg-[#f6f5f3]',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/80 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-3xl space-y-6"
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'block text-[10px] font-light tracking-[0.22em] uppercase sm:tracking-[0.4em] md:text-xs',
            isDark ? 'text-neutral-300' : 'text-neutral-500',
          )}
        >
          {badge}
        </motion.span>

        <blockquote
          className={cn(
            'font-serif text-2xl leading-[1.25] font-light tracking-[0.04em] sm:text-3xl md:text-4xl lg:text-5xl',
            isDark ? 'text-white' : 'text-neutral-900',
          )}
        >
          {title}
        </blockquote>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'mx-auto my-4 h-[1px] w-12 origin-center',
            isDark ? 'bg-neutral-500' : 'bg-neutral-400',
          )}
        />

        <p
          className={cn(
            'mx-auto max-w-xl text-xs leading-relaxed font-light tracking-[0.08em] uppercase sm:text-sm',
            isDark ? 'text-neutral-200' : 'text-neutral-600',
          )}
        >
          {description}
        </p>
      </motion.div>
    </section>
  );
};
