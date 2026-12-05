import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import AdminLayout from '@/layouts/admin/admin-layout';
import { Head, Link, router } from '@inertiajs/react';
import { FileText, Filter, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  author: {
    id: number;
    name: string;
  };
  created_at: string;
}

interface ArticlesIndexProps {
  articles: {
    data: Article[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
    current_page: number;
    last_page: number;
    from: number;
    to: number;
    total: number;
  };
  filters?: {
    search?: string;
    status?: string;
  };
  statuses: Array<{ value: string; label: string }>;
}

interface ArticleActionButtonsProps {
  article: Article;
  onDelete: (article: Article) => void;
}

function ArticleActionButtons({
  article,
  onDelete,
}: ArticleActionButtonsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Link
        href={`/admin/articles/${article.id}/edit`}
        aria-label={`Edit article ${article.title}`}
      >
        <Button variant="outline" size="sm" className="cursor-pointer">
          <Pencil className="h-4 w-4" />
        </Button>
      </Link>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onDelete(article)}
        aria-label={`Delete article ${article.title}`}
        className="cursor-pointer text-red-600 hover:text-red-700"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default function ArticlesIndex({
  articles,
  filters = {},
  statuses,
}: ArticlesIndexProps) {
  const [search, setSearch] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || 'all');
  const [showFilters, setShowFilters] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleFilter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    router.get(
      '/admin/articles',
      {
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
      },
      {
        preserveState: true,
        preserveScroll: true,
      },
    );
  };

  const handleReset = () => {
    setSearch('');
    setStatus('all');
    router.get('/admin/articles', {}, { preserveState: true });
  };

  const handleDelete = () => {
    if (!articleToDelete) return;

    setIsDeleting(true);
    router.delete(`/admin/articles/${articleToDelete.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setArticleToDelete(null);
        setIsDeleting(false);
      },
      onError: () => {
        setIsDeleting(false);
      },
    });
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      draft: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
      archived: 'bg-gray-100 text-gray-800',
    };
    return (
      <Badge className={colors[status as keyof typeof colors] || colors.draft}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getAuthorName = (author: Article['author']) =>
    typeof author === 'object' ? author?.name || '-' : author || '-';

  const formatPublishDate = (publishedAt: string | null) =>
    publishedAt
      ? new Date(publishedAt).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '-';

  return (
    <AdminLayout breadcrumbs={[{ title: 'Articles', href: '/admin/articles' }]}>
      <Head title="Articles" />

      <div className="flex flex-col gap-4 lg:h-[calc(100dvh-9rem)] lg:gap-6">
        {/* Fixed Top Section (Header & Filters) */}
        <div className="shrink-0 space-y-4 lg:space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
                Articles
              </h1>
              <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
                Manage blog articles and news
              </p>
            </div>
            <Link href="/admin/articles/create" className="shrink-0">
              <Button className="flex cursor-pointer items-center gap-2 whitespace-nowrap">
                <Plus className="h-4 w-4 shrink-0" />
                Create Article
              </Button>
            </Link>
          </div>

          {/* Search & Filter Bar */}
          <div className="rounded-2xl border border-neutral-100 bg-white p-3.5 shadow-sm sm:p-4 md:p-6">
            <form
              onSubmit={handleFilter}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search article..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 py-2.5 pr-4 pl-10 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-2 sm:shrink-0 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-sm transition-colors sm:flex-none ${
                    showFilters
                      ? 'border-neutral-300 bg-neutral-100 text-neutral-900'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <Filter className="h-4 w-4 text-neutral-600" /> Filter
                </button>
                <button
                  type="submit"
                  className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-black active:scale-[0.98] sm:flex-none sm:px-6"
                >
                  Search
                </button>
              </div>
            </form>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-neutral-200 bg-neutral-50/50 p-2.5 text-base text-neutral-900 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                  >
                    <option value="all">All Statuses</option>
                    {statuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleFilter()}
                    className="flex-1 cursor-pointer rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-black sm:flex-none"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:flex-none"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Articles Card List & Scrollable Table Container */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm lg:min-h-0 lg:flex-1">
          {/* Mobile Card List */}
          <div className="divide-y divide-neutral-100 md:hidden">
            {articles.data.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <FileText className="mx-auto h-10 w-10 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">No articles found</p>
              </div>
            ) : (
              articles.data.map((article) => (
                <div key={article.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2.5">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="min-w-0 flex-1 text-sm font-semibold break-words text-terra-700 hover:text-terra-800"
                    >
                      {article.title}
                    </Link>
                    <div className="shrink-0">
                      {getStatusBadge(article.status)}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
                      <span>{getAuthorName(article.author)}</span>
                      <span aria-hidden="true">•</span>
                      <span>{formatPublishDate(article.published_at)}</span>
                    </div>
                    <ArticleActionButtons
                      article={article}
                      onDelete={setArticleToDelete}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop / Tablet Scrollable Table */}
          <div className="hidden overflow-auto md:block lg:flex-1">
            <table className="w-full">
              <thead className="sticky top-0 z-10 border-b border-neutral-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase lg:px-6">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase lg:px-6">
                    Author
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase lg:px-6">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase lg:px-6">
                    Publish Date
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium tracking-wider text-gray-500 uppercase lg:px-6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {articles.data.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 text-sm text-gray-500">
                        No articles found
                      </p>
                    </td>
                  </tr>
                ) : (
                  articles.data.map((article) => (
                    <tr key={article.id} className="hover:bg-gray-50">
                      <td className="max-w-xs px-4 py-3.5 lg:max-w-md lg:px-6 lg:py-4">
                        <Link
                          href={`/admin/articles/${article.id}/edit`}
                          className="font-medium break-words text-terra-600 hover:text-terra-700"
                        >
                          {article.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap text-gray-500 lg:px-6 lg:py-4">
                        {getAuthorName(article.author)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap lg:px-6 lg:py-4">
                        {getStatusBadge(article.status)}
                      </td>
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap text-gray-500 lg:px-6 lg:py-4">
                        {formatPublishDate(article.published_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-sm whitespace-nowrap lg:px-6 lg:py-4">
                        <ArticleActionButtons
                          article={article}
                          onDelete={setArticleToDelete}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {articles.data.length > 0 && (
            <Pagination
              pagination={articles}
              className="shrink-0 border-t border-neutral-100 bg-white px-4 py-3 sm:px-6"
            />
          )}
        </div>
      </div>

      {/* Delete Dialog */}
      <Dialog
        open={!!articleToDelete}
        onOpenChange={() => setArticleToDelete(null)}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto p-4 sm:max-w-md sm:p-6">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle>Delete Article</DialogTitle>
            <DialogDescription className="break-words">
              Are you sure you want to delete article &quot;
              {articleToDelete?.title}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button
                variant="outline"
                disabled={isDeleting}
                className="w-full cursor-pointer sm:w-auto"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="w-full cursor-pointer sm:w-auto"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
