import { cn } from '@/lib/utils';
import { SectionBgConfig } from '@/types/shop';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import React from 'react';
import { ArticleItem } from './ArticlesSection';
import {
  getSectionBgStyles,
  isDarkTheme,
  SectionBgOverlay,
} from './sectionBgHelper';

interface RHArticlesSectionProps {
  articles?: ArticleItem[];
  bgConfig?: SectionBgConfig;
}

export const RHArticlesSection: React.FC<RHArticlesSectionProps> = ({
  articles = [],
  bgConfig,
}) => {
  if (!articles || articles.length === 0) return null;

  const isCustom = bgConfig && bgConfig.type !== 'default';
  const isDark = isDarkTheme(bgConfig);

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden border-b px-4 py-14 transition-colors sm:px-6 sm:py-20 md:px-12 md:py-32',
        !isCustom && 'border-neutral-200/60 bg-[#fcfcfb]',
        isCustom && isDark && 'border-white/10 text-white',
        isCustom && !isDark && 'border-neutral-200/60 text-neutral-900',
      )}
      style={getSectionBgStyles(bgConfig)}
    >
      <SectionBgOverlay config={bgConfig} />
      <div className="relative z-10 mx-auto max-w-[1720px] space-y-10 sm:space-y-16">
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
            THE ARCHITECTURAL JOURNAL
          </span>
          <h2
            className={cn(
              'font-serif text-2xl font-light tracking-[0.06em] uppercase sm:text-4xl',
              isDark ? 'text-white' : 'text-neutral-900',
            )}
          >
            DESIGN ESSAYS & DISPATCHES
          </h2>
          <div
            className={cn(
              'mx-auto mt-4 h-[1px] w-12',
              isDark ? 'bg-neutral-500' : 'bg-neutral-400',
            )}
          />
        </motion.div>

        {/* 3-Column Articles */}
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
          className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-3 lg:gap-10"
        >
          {articles.slice(0, 3).map((article) => (
            <motion.div
              key={article.id}
              variants={{
                hidden: { opacity: 0, y: 25 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                },
              }}
            >
              <Link
                href={`/shop/articles/${article.slug}`}
                className={cn(
                  'group flex h-full flex-col border p-5 transition-all duration-300',
                  isDark
                    ? 'border-neutral-700/80 bg-neutral-900/85 text-white backdrop-blur-sm'
                    : 'border-neutral-200/70 bg-white text-neutral-900',
                )}
              >
                <div className="mb-5 aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                  <img
                    src={
                      article.featured_image_url ||
                      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop'
                    }
                    alt={article.title}
                    className="rh-image-zoom h-full w-full object-cover"
                  />
                </div>
                <div className="mt-auto space-y-2">
                  <span
                    className={cn(
                      'block text-[10px] font-light tracking-[0.25em] uppercase',
                      isDark ? 'text-neutral-400' : 'text-neutral-400',
                    )}
                  >
                    ESSAY · {article.published_at || 'ARCHITECTURAL SERIES'}
                  </span>
                  <h4
                    className={cn(
                      'line-clamp-2 font-serif text-xl font-light tracking-[0.04em] uppercase transition-colors',
                      isDark
                        ? 'text-white group-hover:text-neutral-300'
                        : 'text-neutral-900 group-hover:text-neutral-600',
                    )}
                  >
                    {article.title}
                  </h4>
                  {article.excerpt && (
                    <p
                      className={cn(
                        'line-clamp-2 text-xs leading-relaxed font-light',
                        isDark ? 'text-neutral-300' : 'text-neutral-500',
                      )}
                    >
                      {article.excerpt}
                    </p>
                  )}
                  <div className="pt-2">
                    <span
                      className={cn(
                        'border-b pb-0.5 text-[10px] font-medium tracking-[0.25em] uppercase transition-colors',
                        isDark
                          ? 'border-white text-white group-hover:border-neutral-400 group-hover:text-neutral-400'
                          : 'border-neutral-900 text-neutral-900 group-hover:border-neutral-500 group-hover:text-neutral-500',
                      )}
                    >
                      READ ESSAY
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
