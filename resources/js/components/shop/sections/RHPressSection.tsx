import { cn } from '@/lib/utils';
import { HomeTestimonial, SectionBgConfig } from '@/types/shop';
import { motion } from 'framer-motion';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHPressSectionProps {
  testimonials?: HomeTestimonial[];
  bgConfig?: SectionBgConfig;
}

export const RHPressSection: React.FC<RHPressSectionProps> = ({
  testimonials = [],
  bgConfig,
}) => {
  const quotes =
    testimonials && testimonials.length > 0
      ? testimonials
      : [
          {
            id: 1,
            text: 'The architectural proportion and solid teak joinery rival the finest European luxury outdoor collections.',
            author: 'Architectural Digest Indonesia',
            location: 'Design Review',
          },
          {
            id: 2,
            text: 'An exceptional curation of proportion, restraint and enduring materiality that elevates the entire living estate.',
            author: 'Private Residence Commission',
            location: 'Bali Villa Estate',
          },
          {
            id: 3,
            text: 'Masterfully crafted in Jepara with world-class precision. An essential source for luxury hospitality and residential architecture.',
            author: 'Forbes Indonesia',
            location: 'Luxury Living',
          },
        ];

  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-14 transition-colors sm:px-6 sm:py-20 md:px-12 md:py-32',
        !isCustom && 'border-neutral-200/60 bg-white',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 mx-auto max-w-[1400px] space-y-10 sm:space-y-16">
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
            PRESS & ACCOLADES
          </span>
          <h2
            className={cn(
              'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-4xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            RECOGNITION OF EXCELLENCE
          </h2>
          <div
            className={cn(
              'mx-auto mt-4 h-[1px] w-12',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
        </motion.div>

        {/* 3-Column Reviews */}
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
          className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-3 lg:gap-12"
        >
          {quotes.slice(0, 3).map((item) => (
            <motion.div
              key={item.id}
              variants={{
                hidden: { opacity: 0, y: 25 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className={cn(
                'flex flex-col justify-between border p-6 text-center transition-colors sm:p-8',
                isDark
                  ? 'border-neutral-700/80 bg-neutral-900/85 text-white backdrop-blur-sm'
                  : 'border-neutral-200/70 bg-[#fafaf9] text-neutral-900',
              )}
            >
              <div
                className={cn(
                  'mb-4 font-serif text-3xl font-light',
                  isDark ? 'text-neutral-500' : 'text-neutral-300',
                )}
              >
                “
              </div>
              <p
                className={cn(
                  'mb-6 font-serif text-base leading-relaxed font-light italic sm:text-lg',
                  isDark ? 'text-neutral-200' : 'text-neutral-800',
                )}
              >
                {item.text}
              </p>
              <div
                className={cn(
                  'space-y-1 border-t pt-4',
                  isDark ? 'border-neutral-800' : 'border-neutral-200/80',
                )}
              >
                <span
                  className={cn(
                    'block text-[11px] font-medium tracking-[0.2em] uppercase',
                    isDark ? 'text-white' : 'text-neutral-900',
                  )}
                >
                  {item.author}
                </span>
                <span
                  className={cn(
                    'block text-[10px] font-light tracking-[0.15em] uppercase',
                    isDark ? 'text-neutral-400' : 'text-neutral-500',
                  )}
                >
                  {item.location}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
