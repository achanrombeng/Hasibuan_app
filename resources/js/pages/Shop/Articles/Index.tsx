import Pagination from '@/components/pagination';
import { SEOHead } from '@/components/seo';
import ShopLayout from '@/layouts/ShopLayout';
import { Link, router } from '@inertiajs/react';
import {
  ChevronDown,
  Clock,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt_truncated: string;
  featured_image_url: string | null;
  author_name: string;
  formatted_published_at: string;
  read_time: number;
  views: number;
  tags: string[];
}

interface ArticlesIndexProps {
  articles: {
    data: Article[];
    links: {
      first?: string;
      last?: string;
      prev?: string;
      next?: string;
    };
    meta: {
      current_page: number;
      last_page: number;
      from: number;
      to: number;
      total: number;
      links: Array<{
        url: string | null;
        label: string;
        active: boolean;
      }>;
    };
  };
  filters?: {
    search?: string;
    tag?: string;
    sort?: string;
  };
  availableTags?: string[];
}

export default function ArticlesIndex({
  articles,
  filters,
  availableTags = [],
}: ArticlesIndexProps) {
  const safeFilters = (Array.isArray(filters) ? {} : filters) || {};

  const [search, setSearch] = useState(safeFilters.search || '');
  const [tag, setTag] = useState(safeFilters.tag || '');
  const [sort, setSort] = useState(safeFilters.sort || 'latest');
  const [showFilters, setShowFilters] = useState(
    Boolean(
      safeFilters.tag || (safeFilters.sort && safeFilters.sort !== 'latest'),
    ),
  );

  const activeFilterCount =
    (tag ? 1 : 0) + (sort !== 'latest' ? 1 : 0) + (search ? 1 : 0);

  const applyFilters = (newParams?: {
    search?: string;
    tag?: string;
    sort?: string;
  }) => {
    const nextSearch =
      newParams?.search !== undefined ? newParams.search : search;
    const nextTag = newParams?.tag !== undefined ? newParams.tag : tag;
    const nextSort = newParams?.sort !== undefined ? newParams.sort : sort;

    router.get(
      '/shop/articles',
      {
        search: nextSearch || undefined,
        tag: nextTag || undefined,
        sort: nextSort !== 'latest' ? nextSort : undefined,
      },
      {
        preserveState: true,
        preserveScroll: true,
      },
    );
  };

  const handleSearch = () => {
    applyFilters({ search });
  };

  const handleTagSelect = (selectedTag: string) => {
    const newTag = tag === selectedTag ? '' : selectedTag;
    setTag(newTag);
    applyFilters({ tag: newTag });
  };

  const handleSortChange = (newSort: string) => {
    setSort(newSort);
    applyFilters({ sort: newSort });
  };

  const handleReset = () => {
    setSearch('');
    setTag('');
    setSort('latest');
    router.get(
      '/shop/articles',
      {},
      {
        preserveState: true,
        preserveScroll: true,
      },
    );
  };

  const hasArticles = articles && articles.data && articles.data.length > 0;
  const hasMultiplePages =
    articles?.meta?.last_page && articles.meta.last_page > 1;

  return (
    <>
      <SEOHead
        title="Journal & News"
        description="Discover inspiration, design essays, and material craftsmanship insights."
        keywords={[
          'journal',
          'articles',
          'news',
          'furniture design',
          'craftsmanship',
          'architectural living',
        ]}
      />
      <div className="bg-noise" />
      <ShopLayout>
        <main className="min-h-screen bg-white pb-12 sm:pb-16 lg:pb-24">
          {/* Monumental Editorial Header - Black Luxury Banner */}
          <div className="border-b border-neutral-900 bg-neutral-950 px-4 py-12 text-white sm:px-6 sm:py-16 md:py-24">
            <div className="mx-auto max-w-[1720px] space-y-2.5 text-center sm:space-y-3">
              <span className="block text-[10px] font-light tracking-[0.28em] text-neutral-400 uppercase sm:tracking-[0.35em] md:text-xs">
                THE ARCHITECTURAL JOURNAL
              </span>
              <h1 className="font-serif text-2xl font-light tracking-[0.06em] text-white uppercase sm:text-4xl md:text-5xl">
                DESIGN ESSAYS & DISPATCHES
              </h1>
              <div className="mx-auto mt-3 h-[1px] w-12 bg-neutral-700 sm:mt-4" />
              <p className="mx-auto max-w-2xl pt-1.5 text-xs font-light tracking-wide text-neutral-300 sm:pt-2 md:text-sm">
                Explorations in material integrity, artisanal craftsmanship, and
                enduring architectural living.
              </p>
            </div>
          </div>

          <div className="mx-auto max-w-[1720px] px-4 pt-8 sm:px-8 sm:pt-12 md:pt-16 lg:px-12">
            {/* Search & Filter Section */}
            <div className="mx-auto mb-8 max-w-3xl space-y-3 sm:mb-12 sm:space-y-4 lg:mb-14">
              {/* Main Input & Action Buttons Bar */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4" />
                  <input
                    type="text"
                    placeholder="Search articles & essays..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearch();
                    }}
                    className="w-full border border-neutral-300 bg-white py-2.5 pr-10 pl-10 text-base tracking-wider text-neutral-900 placeholder-neutral-400 transition-colors placeholder:text-xs focus:border-neutral-900 focus:outline-none sm:py-3 sm:pl-11 sm:text-xs"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        applyFilters({ search: '' });
                      }}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1 text-neutral-400 hover:text-neutral-900"
                      title="Clear search"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Buttons: Search & Filter */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 bg-neutral-900 px-4 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-neutral-800 sm:flex-none sm:px-6 sm:tracking-[0.2em]"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border px-4 py-3 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors sm:flex-none sm:px-5 sm:tracking-[0.2em] ${
                      showFilters || activeFilterCount > 0
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Filter</span>
                    {activeFilterCount > 0 && (
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                          showFilters
                            ? 'bg-white text-neutral-900'
                            : 'bg-neutral-900 text-white'
                        }`}
                      >
                        {activeFilterCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        showFilters ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Expandable Filter Panel */}
              {showFilters && (
                <div className="space-y-4 border border-neutral-200/80 bg-[#fafaf9] p-4 transition-all sm:space-y-5 sm:p-6">
                  {/* Sort By */}
                  <div>
                    <label className="mb-2.5 block text-[10px] font-medium tracking-[0.25em] text-neutral-500 uppercase">
                      Sort By
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'latest', label: 'Latest Dispatches' },
                        { id: 'oldest', label: 'Archive Order' },
                        { id: 'popular', label: 'Most Read' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSortChange(opt.id)}
                          className={`cursor-pointer px-3 py-2 text-[10px] font-medium tracking-[0.16em] uppercase transition-colors sm:px-4 sm:tracking-[0.2em] ${
                            sort === opt.id
                              ? 'bg-neutral-900 text-white'
                              : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tag Filter */}
                  {availableTags.length > 0 && (
                    <div>
                      <label className="mb-2.5 block text-[10px] font-medium tracking-[0.25em] text-neutral-500 uppercase">
                        Filter by Topic
                      </label>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => handleTagSelect('')}
                          className={`cursor-pointer px-3 py-1.5 text-[10px] font-medium tracking-[0.16em] uppercase transition-colors sm:px-3.5 sm:tracking-[0.2em] ${
                            !tag
                              ? 'bg-neutral-900 text-white'
                              : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                          }`}
                        >
                          All Topics
                        </button>
                        {availableTags.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => handleTagSelect(t)}
                            className={`max-w-full cursor-pointer px-3 py-1.5 text-[10px] font-medium tracking-[0.16em] break-words uppercase transition-colors sm:px-3.5 sm:tracking-[0.2em] ${
                              tag === t
                                ? 'bg-neutral-900 text-white'
                                : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Reset Button */}
                  {activeFilterCount > 0 && (
                    <div className="flex flex-col gap-3 border-t border-neutral-200 pt-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-light">
                        <span>Active filters:</span>
                        {tag && (
                          <strong className="font-medium break-words text-neutral-900 uppercase">
                            Topic: {tag}
                          </strong>
                        )}
                        {search && (
                          <strong className="font-medium break-words text-neutral-900">
                            "{search}"
                          </strong>
                        )}
                        {sort !== 'latest' && (
                          <strong className="font-medium text-neutral-900 uppercase">
                            Sort: {sort}
                          </strong>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start text-[10px] font-medium tracking-[0.2em] text-neutral-900 uppercase hover:underline sm:self-auto"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Active Filter Badges */}
              {!showFilters && activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="text-[10px] tracking-wider text-neutral-400 uppercase">
                    Filters:
                  </span>
                  {search && (
                    <span className="inline-flex max-w-full items-center gap-1.5 border border-neutral-300 bg-white px-3 py-1 text-[11px] text-neutral-800">
                      <span className="max-w-[200px] truncate sm:max-w-xs">
                        "{search}"
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          applyFilters({ search: '' });
                        }}
                        aria-label="Remove search filter"
                        className="shrink-0 cursor-pointer hover:text-neutral-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {tag && (
                    <span className="inline-flex max-w-full items-center gap-1.5 border border-neutral-900 bg-neutral-900 px-3 py-1 text-[10px] tracking-wider text-white uppercase">
                      <span className="truncate">{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleTagSelect('')}
                        aria-label="Remove topic filter"
                        className="shrink-0 cursor-pointer hover:opacity-75"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {sort !== 'latest' && (
                    <span className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3 py-1 text-[11px] text-neutral-800 uppercase">
                      Sort: {sort}
                      <button
                        type="button"
                        onClick={() => handleSortChange('latest')}
                        aria-label="Reset sort"
                        className="cursor-pointer hover:text-neutral-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleReset}
                    className="cursor-pointer px-1 py-0.5 text-[10px] font-medium tracking-wider text-neutral-500 uppercase hover:text-neutral-900 hover:underline sm:ml-1"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Articles Grid */}
            {!hasArticles ? (
              <div className="border border-neutral-200/80 bg-[#fafaf9] px-4 py-14 text-center sm:px-6 sm:py-24">
                <p className="font-serif text-lg font-light tracking-widest text-neutral-500 uppercase sm:text-xl">
                  No essays found
                </p>
                <p className="mx-auto mt-2 max-w-md text-xs font-light text-neutral-400">
                  Try adjusting your search query or filter criteria.
                </p>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border border-neutral-300 bg-white px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] text-neutral-800 uppercase transition-colors hover:border-neutral-900"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8 xl:gap-10">
                  {articles.data.map((article) => (
                    <Link
                      key={article.id}
                      href={`/shop/articles/${article.slug}`}
                      className="group flex flex-col border border-neutral-200/80 bg-white p-4 transition-all duration-300 hover:border-neutral-400 sm:p-5"
                    >
                      {/* Featured Image */}
                      <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden bg-neutral-100 sm:mb-5">
                        {article.featured_image_url ? (
                          <img
                            src={article.featured_image_url}
                            alt={article.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-neutral-50 px-4 text-center">
                            <span className="font-serif text-xs tracking-widest text-neutral-300 uppercase sm:text-sm">
                              ARCHITECTURAL DISPATCH
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 flex-col justify-between space-y-3">
                        <div>
                          <span className="mb-1.5 block text-[10px] font-light tracking-[0.22em] text-neutral-400 uppercase sm:mb-2 sm:tracking-[0.25em]">
                            ESSAY ·{' '}
                            {article.formatted_published_at || 'ARCHIVE'}
                          </span>

                          <h3 className="line-clamp-2 font-serif text-lg font-light tracking-[0.04em] text-neutral-900 uppercase transition-colors group-hover:text-neutral-600 sm:text-xl">
                            {article.title}
                          </h3>

                          <p className="mt-2 line-clamp-3 text-xs leading-relaxed font-light text-neutral-500">
                            {article.excerpt_truncated}
                          </p>
                        </div>

                        <div>
                          {/* Tags */}
                          {article.tags && article.tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {article.tags.slice(0, 3).map((t, idx) => (
                                <span
                                  key={idx}
                                  className="border border-neutral-200 bg-neutral-50/50 px-2 py-0.5 text-[9px] tracking-[0.15em] text-neutral-600 uppercase"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Metadata & CTA */}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 sm:mt-5">
                            <div className="flex items-center gap-3 text-[10px] font-light tracking-wider text-neutral-400 uppercase">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {article.read_time}m read
                              </span>
                            </div>

                            <span className="border-b border-neutral-900 pb-0.5 text-[10px] font-medium tracking-[0.22em] text-neutral-900 uppercase transition-colors group-hover:border-neutral-500 group-hover:text-neutral-500 sm:tracking-[0.25em]">
                              READ ESSAY
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {hasMultiplePages && (
                  <div className="mt-10 sm:mt-14 lg:mt-16">
                    <Pagination
                      pagination={articles}
                      showPerPage={false}
                      className="border-neutral-200/80 px-0 pt-6 sm:px-0 sm:pt-8"
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </ShopLayout>
    </>
  );
}
