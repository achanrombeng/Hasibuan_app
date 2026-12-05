import { cn } from '@/lib/utils';
import { HomeValue, SectionBgConfig } from '@/types/shop';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Feather,
  Globe,
  Leaf,
  LucideIcon,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import React from 'react';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHValuesSectionProps {
  badge?: string;
  title?: string;
  values: HomeValue[];
  bgConfig?: SectionBgConfig;
}

const iconMap: Record<string, LucideIcon> = {
  leaf: Leaf,
  truck: Truck,
  'shield-check': ShieldCheck,
  award: Award,
  sparkles: Sparkles,
  feather: Feather,
  globe: Globe,
};

export const RHValuesSection: React.FC<RHValuesSectionProps> = ({
  badge = 'OUR PHILOSOPHY',
  title = 'VITRUVIAN VALUES & COMMITMENTS',
  values = [],
  bgConfig,
}) => {
  if (!values || values.length === 0) return null;

  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-14 transition-colors sm:px-6 sm:py-20 md:px-12 md:py-28',
        !isCustom && 'border-neutral-200/80 bg-[#f6f5f3]',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/80 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 mx-auto max-w-[1500px] space-y-10 sm:space-y-16">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl space-y-3 text-center"
        >
          <span
            className={cn(
              'block text-[10px] font-light tracking-[0.35em] uppercase md:text-xs',
              isDark ? 'text-neutral-300' : 'text-neutral-500',
            )}
          >
            {badge}
          </span>
          <h2
            className={cn(
              'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-4xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            {title}
          </h2>
          <div
            className={cn(
              'mx-auto mt-4 h-[1px] w-12',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
        </motion.div>

        {/* Pillars Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.14,
              },
            },
          }}
          className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-3 lg:gap-12"
        >
          {values.map((item, idx) => {
            const IconComponent = iconMap[item.icon] || CheckCircle2;

            return (
              <motion.div
                key={idx}
                variants={{
                  hidden: { opacity: 0, y: 25 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                className={cn(
                  'flex flex-col items-center space-y-3 border p-6 text-center transition-colors sm:space-y-4 sm:p-8 lg:p-10',
                  isDark
                    ? 'border-neutral-700/80 bg-neutral-900/85 text-white backdrop-blur-sm'
                    : 'border-neutral-200/80 bg-white text-neutral-900',
                )}
              >
                <div
                  className={cn(
                    'mb-2 rounded-full border p-3',
                    isDark
                      ? 'border-neutral-700 bg-neutral-800 text-neutral-200'
                      : 'border-neutral-200/60 bg-neutral-50 text-neutral-700',
                  )}
                >
                  <IconComponent size={20} strokeWidth={1.5} />
                </div>
                <h3
                  className={cn(
                    'font-serif text-lg font-medium tracking-[0.08em] uppercase',
                    isDark ? 'text-white' : 'text-neutral-900',
                  )}
                >
                  {item.title}
                </h3>
                <p
                  className={cn(
                    'text-xs leading-relaxed font-light tracking-wide sm:text-sm',
                    isDark ? 'text-neutral-300' : 'text-neutral-600',
                  )}
                >
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
