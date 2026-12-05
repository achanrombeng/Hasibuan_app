import ShopLayout from '@/layouts/ShopLayout';
import { Head, Link } from '@inertiajs/react';
import { Calendar, ChevronRight, Home, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import type { ComponentPropsWithoutRef } from 'react';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image_url: string | null;
  author_name: string;
  formatted_published_at: string;
  read_time: number;
  views: number;
  tags: string[];
  meta_title: string | null;
  meta_description: string | null;
}

interface ArticleShowProps {
  article: Article | { data: Article };
}

function sanitizeArticleHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
}

export default function ArticleShow({ article }: ArticleShowProps) {
  const articleData: Article = 'data' in article ? article.data : article;
  const rawContent = articleData?.content || '';
  const isHtmlContent =
    /<(?:p|div|h[1-6]|ul|ol|li|blockquote|img|figure|section|table)\b[^>]*>/i.test(
      rawContent.trim(),
    );

  return (
    <ShopLayout showFooter={true} showWhatsApp={true}>
      <Head title={articleData?.meta_title || articleData?.title || 'Article'}>
        <meta
          name="description"
          content={articleData?.meta_description || articleData?.excerpt || ''}
        />
        {articleData?.meta_title && (
          <meta property="og:title" content={articleData.meta_title} />
        )}
        {articleData?.excerpt && (
          <meta property="og:description" content={articleData.excerpt} />
        )}
        {articleData?.featured_image_url && (
          <meta property="og:image" content={articleData.featured_image_url} />
        )}
      </Head>

      <main className="min-h-screen bg-[#fafaf9] pt-4 pb-12 sm:pt-8 sm:pb-16 lg:pb-24">
        <div className="mx-auto max-w-[1720px] px-4 sm:px-8 lg:px-12">
          {/* Breadcrumb matching luxury navigation */}
          <div className="mb-5 flex items-center sm:mb-8">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[10px] font-light tracking-[0.16em] text-neutral-500 uppercase sm:gap-2 sm:tracking-[0.2em]"
            >
              <Link
                href="/shop"
                className="flex shrink-0 items-center gap-1 transition-colors hover:text-neutral-900"
              >
                <Home size={12} className="text-neutral-400" />
                <span>Home</span>
              </Link>
              <ChevronRight size={10} className="shrink-0 text-neutral-300" />
              <Link
                href="/shop/articles"
                className="shrink-0 transition-colors hover:text-neutral-900"
              >
                Journal
              </Link>
              <ChevronRight size={10} className="shrink-0 text-neutral-300" />
              <span className="max-w-full min-w-0 truncate font-medium text-neutral-900 sm:max-w-md">
                {articleData?.title}
              </span>
            </nav>
          </div>

          {/* Article Content Container */}
          <article className="mx-auto max-w-4xl overflow-hidden border border-neutral-200/80 bg-white p-4 sm:p-8 md:p-14">
            {/* Category / Eyebrow */}
            <span className="mb-2.5 block text-[10px] font-light tracking-[0.26em] text-neutral-400 uppercase sm:mb-3 sm:tracking-[0.35em] md:text-xs">
              ARCHITECTURAL ESSAY
            </span>

            {/* Title */}
            <h1 className="mb-5 font-serif text-2xl leading-tight font-light tracking-[0.04em] break-words text-neutral-900 uppercase sm:mb-6 sm:text-4xl md:text-5xl">
              {articleData?.title}
            </h1>

            {/* Metadata Bar */}
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-neutral-100 py-3 text-[10px] tracking-wider text-neutral-500 uppercase sm:mb-8 sm:gap-6 sm:py-4 sm:text-[11px]">
              <div className="flex items-center">
                <User className="mr-1.5 h-3.5 w-3.5 shrink-0 text-neutral-400 sm:mr-2" />
                <span className="font-medium text-neutral-900">
                  {articleData?.author_name}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="mr-1.5 h-3.5 w-3.5 shrink-0 text-neutral-400 sm:mr-2" />
                <span>{articleData?.formatted_published_at}</span>
              </div>
              {articleData?.read_time && (
                <span>{articleData.read_time} Min Read</span>
              )}
            </div>

            {/* Featured Image */}
            {articleData?.featured_image_url && (
              <div className="mb-6 overflow-hidden border border-neutral-200/60 bg-neutral-100 sm:mb-10">
                <img
                  src={articleData.featured_image_url}
                  alt={articleData.title}
                  className="h-auto max-h-[380px] w-full object-cover sm:max-h-[550px]"
                />
              </div>
            )}

            {/* Tags */}
            {articleData?.tags && articleData.tags.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-1.5 sm:mb-10 sm:gap-2">
                {articleData.tags.map((tag: string, idx: number) => (
                  <Link
                    key={idx}
                    href={`/shop/articles?tag=${encodeURIComponent(tag)}`}
                    className="max-w-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10px] tracking-wider break-words text-neutral-700 uppercase transition-colors hover:border-neutral-900 hover:text-neutral-900 sm:px-3"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Article Content */}
            <div className="prose prose-neutral max-w-none overflow-x-hidden leading-relaxed break-words text-neutral-700">
              {isHtmlContent ? (
                <div
                  className="article-html"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeArticleHtml(rawContent),
                  }}
                />
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ ...props }) => (
                      <h1
                        className="mt-7 mb-3 font-serif text-2xl font-light tracking-wide text-neutral-900 uppercase sm:mt-10 sm:mb-4 sm:text-3xl"
                        {...props}
                      />
                    ),
                    h2: ({ ...props }) => (
                      <h2
                        className="mt-6 mb-2.5 font-serif text-xl font-light tracking-wide text-neutral-900 uppercase sm:mt-8 sm:mb-3 sm:text-2xl"
                        {...props}
                      />
                    ),
                    h3: ({ ...props }) => (
                      <h3
                        className="mt-5 mb-2 font-serif text-lg font-light text-neutral-900 uppercase sm:mt-6 sm:text-xl"
                        {...props}
                      />
                    ),
                    p: ({ ...props }) => (
                      <p
                        className="mb-4 text-sm leading-relaxed font-light text-neutral-600 sm:mb-6 md:text-base"
                        {...props}
                      />
                    ),
                    ul: ({ ...props }) => (
                      <ul
                        className="mb-4 ml-5 list-disc space-y-2 text-sm font-light text-neutral-600 sm:mb-6 sm:ml-6 md:text-base"
                        {...props}
                      />
                    ),
                    ol: ({ ...props }) => (
                      <ol
                        className="mb-4 ml-5 list-decimal space-y-2 text-sm font-light text-neutral-600 sm:mb-6 sm:ml-6 md:text-base"
                        {...props}
                      />
                    ),
                    blockquote: ({ ...props }) => (
                      <blockquote
                        className="my-5 border-l-2 border-neutral-900 bg-neutral-50 p-4 font-serif text-base text-neutral-800 italic sm:my-6 sm:p-5 md:text-lg"
                        {...props}
                      />
                    ),
                    code: ({
                      className,
                      children,
                      ...props
                    }: ComponentPropsWithoutRef<'code'>) => {
                      const match = /language-(\w+)/.exec(className || '');
                      return match ? (
                        <code
                          className="block max-w-full overflow-x-auto bg-neutral-900 p-4 font-mono text-xs text-neutral-100"
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <code
                          className="bg-neutral-100 px-1.5 py-0.5 font-mono text-xs break-words text-neutral-800"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                    table: ({ ...props }) => (
                      <div className="my-5 w-full overflow-x-auto sm:my-6">
                        <table {...props} />
                      </div>
                    ),
                    img: ({ ...props }) => (
                      <img
                        className="my-5 block h-auto max-w-full border border-neutral-200 sm:my-8"
                        {...props}
                      />
                    ),
                    a: ({ ...props }) => (
                      <a
                        className="break-words text-neutral-900 underline underline-offset-4 transition-colors hover:text-neutral-600"
                        {...props}
                      />
                    ),
                  }}
                >
                  {rawContent}
                </ReactMarkdown>
              )}
            </div>

            {/* Back to Journal Link */}
            <div className="mt-10 border-t border-neutral-200 pt-6 sm:mt-14 sm:pt-8">
              <Link
                href="/shop/articles"
                className="inline-flex items-center border-b border-neutral-900 pb-0.5 text-[11px] font-medium tracking-[0.22em] text-neutral-900 uppercase transition-colors hover:border-neutral-500 hover:text-neutral-500 sm:tracking-[0.25em]"
              >
                ← RETURN TO JOURNAL
              </Link>
            </div>
          </article>
        </div>
      </main>
    </ShopLayout>
  );
}
