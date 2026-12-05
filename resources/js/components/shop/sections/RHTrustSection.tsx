import { cn } from '@/lib/utils';
import { SectionBgConfig } from '@/types/shop';
import { motion } from 'framer-motion';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface TrustLogo {
  name: string;
  logo_url?: string;
}

interface RHTrustSectionProps {
  logos: (string | TrustLogo)[];
  bgConfig?: SectionBgConfig;
}

export const RHTrustSection: React.FC<RHTrustSectionProps> = ({
  logos = [],
  bgConfig,
}) => {
  if (!logos || logos.length === 0) return null;

  const normalizedLogos: TrustLogo[] = logos.map((logo) =>
    typeof logo === 'string' ? { name: logo, logo_url: '' } : logo,
  );

  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-10 transition-colors select-none sm:px-6 sm:py-12 md:py-16',
        !isCustom && 'border-neutral-200/60 bg-[#fcfcfb]',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-[1400px] space-y-6 text-center"
      >
        <span
          className={cn(
            'block text-[10px] font-light tracking-[0.35em] uppercase',
            isDark ? 'text-neutral-300' : 'text-neutral-400',
          )}
        >
          FEATURED IN & ARCHITECTURAL ACCREDITATIONS
        </span>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08,
              },
            },
          }}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:gap-14 lg:gap-20"
        >
          {normalizedLogos.map((logo, idx) => (
            <motion.div
              key={`${logo.name}-${idx}`}
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className={cn(
                'flex items-center justify-center transition-opacity duration-300',
                isDark
                  ? 'opacity-80 hover:opacity-100'
                  : 'opacity-65 hover:opacity-100',
              )}
            >
              {logo.logo_url ? (
                <img
                  src={logo.logo_url}
                  alt={logo.name}
                  className={cn(
                    'h-6 w-auto object-contain filter sm:h-8',
                    isDark ? 'brightness-200 contrast-125' : 'grayscale',
                  )}
                />
              ) : (
                <span
                  className={cn(
                    'font-serif text-sm font-light tracking-[0.1em] uppercase sm:text-2xl sm:tracking-[0.12em]',
                    isDark ? 'text-neutral-100' : 'text-neutral-700',
                  )}
                >
                  {logo.name}
                </span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};
