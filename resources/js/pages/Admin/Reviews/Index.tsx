import ComingSoonSection from '@/components/admin/ComingSoonSection';
import AdminLayout from '@/layouts/admin/admin-layout';
import { Head, router } from '@inertiajs/react';
import { Check, Clock, Filter, Search, Star, User } from 'lucide-react';
import { useState } from 'react';

interface Review {
  id: number;
  product: { id: number; name: string; image: string | null } | null;
  user: { id: number; name: string } | null;
  rating: number;
  title: string | null;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

interface ReviewsIndexProps {
  reviews: Review[];
  filters?: { filter?: Record<string, string> };
  next_page_url?: string | null;
}

const DEMO_REVIEWS: Review[] = [
  {
    id: 1,
    product: { id: 101, name: 'Teak Wood Lounge Chair', image: null },
    user: { id: 1, name: 'Sarah Jenkins' },
    rating: 5,
    title: 'Extremely Comfortable!',
    comment:
      'The quality of the teak wood and finishing is outstanding. Perfect for relaxing.',
    is_approved: true,
    created_at: '2026-08-22',
  },
  {
    id: 2,
    product: { id: 102, name: 'Minimalist 3-Seater Sofa', image: null },
    user: { id: 2, name: 'David Miller' },
    rating: 4,
    title: 'Elegant Design',
    comment: 'Plush cushioning and very neat stitching. Fast delivery.',
    is_approved: false,
    created_at: '2026-08-20',
  },
];

export default function ReviewsIndex({ reviews, filters }: ReviewsIndexProps) {
  const filterObj =
    filters?.filter && typeof filters.filter === 'object' ? filters.filter : {};
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(filterObj.is_approved || '');
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (value: string) => {
    setStatusFilter(value);
    router.get(
      '/admin/reviews',
      value ? { 'filter[is_approved]': value } : {},
      { preserveState: true },
    );
  };

  const handleReset = () => {
    setSearch('');
    setStatusFilter('');
    router.get('/admin/reviews', {}, { preserveState: true });
  };

  const displayReviews = reviews && reviews.length > 0 ? reviews : DEMO_REVIEWS;

  return (
    <AdminLayout breadcrumbs={[{ title: 'Reviews', href: '/admin/reviews' }]}>
      <Head title="Manage Reviews - Coming Soon" />

      <ComingSoonSection>
        <div className="space-y-4 sm:space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
              Manage Reviews
            </h1>
            <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
              Moderate product reviews from customers
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="rounded-2xl border border-neutral-100 bg-white p-3.5 shadow-sm sm:p-4 md:p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFilterChange(statusFilter);
              }}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search reviews..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 py-2.5 pr-4 pl-10 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-2 sm:shrink-0 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-sm transition-colors sm:flex-none ${
                    showFilters
                      ? 'border-neutral-300 bg-neutral-100 text-neutral-900'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <Filter className="h-4 w-4 text-neutral-600" /> Filter
                </button>
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-black active:scale-[0.98] sm:flex-none sm:px-6"
                >
                  Search
                </button>
              </div>
            </form>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                    Review Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-neutral-200 bg-neutral-50/50 p-2.5 text-base text-neutral-900 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                  >
                    <option value="">All Statuses</option>
                    <option value="1">Approved</option>
                    <option value="0">Pending</option>
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleFilterChange(statusFilter)}
                    className="flex-1 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-black sm:flex-none"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:flex-none"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="space-y-3 sm:space-y-4">
            {displayReviews.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="min-w-0">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood/10 sm:h-10 sm:w-10">
                        <User className="h-4 w-4 text-wood sm:h-5 sm:w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-terra-900 sm:text-base">
                          {review.user?.name || 'Anonymous'}
                        </p>
                        <p className="text-xs text-terra-500 sm:text-sm">
                          {review.created_at}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${review.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}
                    >
                      {review.is_approved ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="mb-2 text-xs break-words text-terra-600 sm:text-sm">
                    Product:{' '}
                    <span className="font-medium text-terra-900">
                      {review.product?.name || '-'}
                    </span>
                  </p>
                  <div className="mb-2.5 flex items-center gap-1 sm:mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-terra-200'}`}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <p className="mb-1 text-sm font-medium break-words text-terra-900 sm:text-base">
                      {review.title}
                    </p>
                  )}
                  <p className="text-sm break-words text-terra-700 sm:text-base">
                    {review.comment}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ComingSoonSection>
    </AdminLayout>
  );
}
