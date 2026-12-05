import ProductBulkImageModal from '@/components/admin/ProductBulkImageModal';
import ProductImportModal from '@/components/admin/ProductImportModal';
import Pagination from '@/components/pagination';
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
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileEdit,
  FileSpreadsheet,
  Filter,
  Image as ImageIcon,
  Images,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  status: { value: string; label: string };
  category: { id: number; name: string } | null;
  primary_image: { id: number; image_url: string } | null;
  images: Array<{ id: number; image_url: string }>;
  images_count?: number;
  created_at: string;
}

interface Category {
  id: number;
  name: string;
}

interface ProductsIndexProps {
  products: {
    data: Product[];
    links: {
      first?: string;
      last?: string;
      prev?: string;
      next?: string;
    };
    meta: {
      current_page: number;
      last_page: number;
      per_page?: number;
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
  stats?: {
    total: number;
    active: number;
    draft: number;
  };
  filters?: { filter?: Record<string, string> };
}

export default function ProductsIndex({
  products,
  stats,
  filters,
  categories,
  statuses,
}: ProductsIndexProps & {
  categories: { data: Category[] };
  statuses: { value: string; name: string }[];
  saleTypes?: { value: string; name: string }[];
}) {
  const { url } = usePage();

  // Safely get filter values
  const filterObj =
    filters?.filter && typeof filters.filter === 'object' ? filters.filter : {};

  const currentSearchTerm =
    filterObj.search || filterObj.name || filterObj.sku || '';
  const currentCategory = filterObj.category_id || 'all';
  const currentStatus = filterObj.status || 'all';
  const currentFeatured = filterObj.is_featured || 'all';

  const [search, setSearch] = useState(currentSearchTerm);
  const [category, setCategory] = useState(currentCategory);
  const [status, setStatus] = useState(currentStatus);
  const [isFeatured, setIsFeatured] = useState(currentFeatured);
  const filtersKey = JSON.stringify({
    search: currentSearchTerm,
    category: currentCategory,
    status: currentStatus,
    isFeatured: currentFeatured,
  });
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);

  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setSearch(currentSearchTerm);
    setCategory(currentCategory);
    setStatus(currentStatus);
    setIsFeatured(currentFeatured);
  }

  const hasActiveFilters = Boolean(
    (filterObj.category_id && filterObj.category_id !== 'all') ||
      (filterObj.status && filterObj.status !== 'all') ||
      (filterObj.is_featured && filterObj.is_featured !== 'all'),
  );
  const [showFilters, setShowFilters] = useState(hasActiveFilters);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showBulkImageModal, setShowBulkImageModal] = useState(false);

  const productData = products.data;

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Keep last active query in sessionStorage so Show/Edit back buttons can restore exact state
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const queryIdx = url.indexOf('?');
      if (queryIdx !== -1) {
        sessionStorage.setItem(
          'admin_products_last_query',
          url.substring(queryIdx),
        );
      }
    }
  }, [url]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const fetchProducts = (overrides?: {
    search?: string;
    category?: string;
    status?: string;
    isFeatured?: string;
  }) => {
    const nextSearch =
      overrides?.search !== undefined ? overrides.search : search;
    const nextCategory =
      overrides?.category !== undefined ? overrides.category : category;
    const nextStatus =
      overrides?.status !== undefined ? overrides.status : status;
    const nextFeatured =
      overrides?.isFeatured !== undefined ? overrides.isFeatured : isFeatured;

    const params: Record<string, string> = {};
    if (nextSearch.trim()) params['filter[name]'] = nextSearch.trim();
    if (nextCategory && nextCategory !== 'all') {
      params['filter[category_id]'] = nextCategory;
    }
    if (nextStatus && nextStatus !== 'all') {
      params['filter[status]'] = nextStatus;
    }
    if (nextFeatured && nextFeatured !== 'all') {
      params['filter[is_featured]'] = nextFeatured;
    }

    const currentParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const perPage = currentParams?.get('per_page');
    if (perPage) params['per_page'] = perPage;

    setIsSearching(true);
    router.get('/admin/products', params, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
      onFinish: () => setIsSearching(false),
    });
  };

  const handleSearchInputChange = (nextValue: string) => {
    setSearch(nextValue);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setIsSearching(true);
    searchTimerRef.current = setTimeout(() => {
      fetchProducts({ search: nextValue });
    }, 350);
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    fetchProducts();
  };

  const handleCategoryChange = (newCategory: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setCategory(newCategory);
    fetchProducts({ category: newCategory });
  };

  const handleStatusChange = (newStatus: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setStatus(newStatus);
    fetchProducts({ status: newStatus });
  };

  const handleClearSearch = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setSearch('');
    fetchProducts({ search: '' });
  };

  const handleReset = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    setSearch('');
    setCategory('all');
    setStatus('all');
    setIsFeatured('all');
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('admin_products_last_query');
    }
    router.get('/admin/products', {}, { preserveState: true, replace: true });
  };

  const confirmDelete = (product: Product) => {
    setProductToDelete(product);
  };

  const handleDelete = () => {
    if (productToDelete) {
      setIsDeleting(true);
      router.delete(`/admin/products/${productToDelete.id}`, {
        preserveScroll: true,
        preserveState: true,
        onFinish: () => {
          setIsDeleting(false);
          setProductToDelete(null);
        },
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'draft':
        return 'bg-gray-100 text-gray-700';
      case 'archived':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: { value: string; label: string }) => {
    switch (status.value) {
      case 'active':
        return 'Active';
      case 'draft':
        return 'Draft';
      case 'inactive':
        return 'Inactive';
      case 'out_of_stock':
        return 'Out of Stock';
      case 'discontinued':
        return 'Discontinued';
      default:
        return status.label || status.value;
    }
  };

  return (
    <AdminLayout breadcrumbs={[{ title: 'Products', href: '/admin/products' }]}>
      <Head title="Manage Products" />
      <div className="flex flex-col gap-4 lg:h-[calc(100dvh-9rem)] lg:gap-6">
        {/* Fixed Top Section (Header & Filters) */}
        <div className="shrink-0 space-y-4 lg:space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
                Manage Products
              </h1>
              <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
                Manage all products in your shop
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setShowBulkImageModal(true)}
                className="border-sand-300 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border bg-sand-50/80 px-3 py-2 text-xs font-semibold whitespace-nowrap text-terra-900 shadow-sm transition-all hover:bg-sand-100 active:scale-[0.98] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <Images className="h-4 w-4 shrink-0 text-terra-800" />
                <span>Bulk Upload Photos</span>
              </button>
              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-terra-200 bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-terra-900 shadow-sm transition-all hover:bg-terra-50/70 active:scale-[0.98] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-terra-700" />
                <span>Import Excel</span>
              </button>
              <Link
                href={`/admin/products/create?return_to=${encodeURIComponent(url)}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white transition-all hover:bg-teal-700 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <Plus className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Add Product
              </Link>
            </div>
          </div>

          {/* Stats Cards: Total, Active, Draft */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {/* Total Product */}
            <button
              type="button"
              onClick={() => handleStatusChange('all')}
              className={`group col-span-2 flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3.5 text-left shadow-sm transition-all duration-200 hover:shadow-md sm:col-span-1 sm:p-4 ${
                status === 'all'
                  ? 'border-wood/50 bg-sand-50/80 ring-2 ring-wood/15'
                  : 'border-terra-100 bg-white hover:border-terra-200'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-wood/10 text-wood transition-transform group-hover:scale-105 sm:h-11 sm:w-11">
                  <Package className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium tracking-wider text-terra-500 uppercase sm:text-xs">
                    Total Product
                  </p>
                  <p className="text-xl font-bold text-terra-900 sm:text-2xl">
                    {stats?.total ?? products.meta.total}
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors sm:text-xs ${
                  status === 'all'
                    ? 'bg-wood text-white'
                    : 'bg-sand-100 text-terra-600 group-hover:bg-sand-200'
                }`}
              >
                All
              </span>
            </button>

            {/* Active Product */}
            <button
              type="button"
              onClick={() => handleStatusChange('active')}
              className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3.5 text-left shadow-sm transition-all duration-200 hover:shadow-md sm:p-4 ${
                status === 'active'
                  ? 'border-emerald-500/50 bg-emerald-50/70 ring-2 ring-emerald-500/15'
                  : 'border-terra-100 bg-white hover:border-terra-200'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform group-hover:scale-105 sm:h-11 sm:w-11">
                  <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium tracking-wider text-terra-500 uppercase sm:text-xs">
                    Active Product
                  </p>
                  <p className="text-xl font-bold text-emerald-700 sm:text-2xl">
                    {stats?.active ?? 0}
                  </p>
                </div>
              </div>
              <span
                className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors sm:inline-flex ${
                  status === 'active'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-100 text-emerald-700 group-hover:bg-emerald-200'
                }`}
              >
                Active
              </span>
            </button>

            {/* Draft Product */}
            <button
              type="button"
              onClick={() => handleStatusChange('draft')}
              className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3.5 text-left shadow-sm transition-all duration-200 hover:shadow-md sm:p-4 ${
                status === 'draft'
                  ? 'border-amber-500/50 bg-amber-50/70 ring-2 ring-amber-500/15'
                  : 'border-terra-100 bg-white hover:border-terra-200'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-transform group-hover:scale-105 sm:h-11 sm:w-11">
                  <FileEdit className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium tracking-wider text-terra-500 uppercase sm:text-xs">
                    Draft Product
                  </p>
                  <p className="text-xl font-bold text-amber-700 sm:text-2xl">
                    {stats?.draft ?? 0}
                  </p>
                </div>
              </div>
              <span
                className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors sm:inline-flex ${
                  status === 'draft'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-100 text-amber-700 group-hover:bg-amber-200'
                }`}
              >
                Draft
              </span>
            </button>
          </div>

          {/* Filters */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-sm sm:p-3.5">
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="relative flex-1">
                <div className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400">
                  {isSearching ? (
                    <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Search products by name or SKU..."
                  value={search}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 py-2.5 pr-10 pl-10 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                />
                {search.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-sm transition-colors sm:w-auto ${
                    showFilters
                      ? 'border-neutral-300 bg-neutral-100 text-neutral-900'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <Filter className="h-4 w-4 text-neutral-600" />
                  <span>Filter</span>
                </button>
              </div>
            </form>

            {showFilters && (
              <div className="mt-3 grid animate-in grid-cols-1 gap-3.5 border-t border-terra-100 pt-3.5 duration-200 slide-in-from-top-2 sm:grid-cols-2 sm:gap-4 sm:pt-4 lg:grid-cols-3">
                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-xs font-medium text-terra-700 sm:text-sm">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full rounded-lg border border-terra-200 bg-white px-3 py-2 text-base focus:ring-2 focus:ring-wood/50 focus:outline-none sm:text-sm"
                  >
                    <option value="all">All Categories</option>
                    {categories.data.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <label className="text-xs font-medium text-terra-700 sm:text-sm">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="w-full rounded-lg border border-terra-200 bg-white px-3 py-2 text-base focus:ring-2 focus:ring-wood/50 focus:outline-none sm:text-sm"
                  >
                    <option value="all">All Status</option>
                    {statuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full cursor-pointer rounded-lg border border-terra-200 px-4 py-2 text-sm font-medium text-terra-600 transition-colors hover:bg-terra-50 lg:w-auto"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Products List / Table Container */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-terra-100 bg-white shadow-sm lg:min-h-0 lg:flex-1">
          {/* Mobile Product Card List (< md) */}
          <div className="divide-y divide-terra-100 md:hidden">
            {productData.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-terra-500">
                No products yet
              </div>
            ) : (
              productData.map((product) => {
                const imageUrl =
                  product.primary_image?.image_url ||
                  (product.images && product.images.length > 0
                    ? product.images[0].image_url
                    : null);
                const totalImg =
                  product.images_count ?? product.images?.length ?? 0;

                return (
                  <div key={product.id} className="space-y-3 p-3.5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-terra-100">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-terra-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-sm font-semibold text-terra-900">
                            {product.name}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${getStatusColor(product.status.value)}`}
                          >
                            {getStatusLabel(product.status)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-terra-500">
                          {product.sku && <span>SKU: {product.sku}</span>}
                          {product.category?.name && (
                            <span>&bull; {product.category.name}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                          totalImg > 0
                            ? 'border border-sand-200/80 bg-sand-100/80 text-terra-800'
                            : 'border border-amber-200/70 bg-amber-50 text-amber-700'
                        }`}
                      >
                        <ImageIcon className="h-3 w-3 opacity-70" />
                        <span>
                          {totalImg} {totalImg === 1 ? 'image' : 'images'}
                        </span>
                      </span>

                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/products/${product.id}?return_to=${encodeURIComponent(url)}`}
                          className="rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100"
                          title="View"
                          aria-label={`View ${product.name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit?return_to=${encodeURIComponent(url)}`}
                          className="rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100"
                          title="Edit"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => confirmDelete(product)}
                          className="cursor-pointer rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                          title="Delete"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop / Tablet Table (>= md) */}
          <div className="hidden flex-1 overflow-x-auto overflow-y-auto md:block">
            <table className="w-full">
              <thead className="sticky top-0 z-10 border-b border-terra-100 bg-sand-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-terra-600">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-terra-600">
                    SKU
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-terra-600">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-terra-600">
                    Total Images
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-terra-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-terra-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-terra-100">
                {productData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-terra-500"
                    >
                      No products yet
                    </td>
                  </tr>
                ) : (
                  productData.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-sand-50/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-terra-100">
                            {(() => {
                              const imageUrl =
                                product.primary_image?.image_url ||
                                (product.images && product.images.length > 0
                                  ? product.images[0].image_url
                                  : null);
                              return imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="h-6 w-6 text-terra-400" />
                              );
                            })()}
                          </div>
                          <p className="font-medium text-terra-900">
                            {product.name}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap text-terra-600">
                        {product.sku}
                      </td>
                      <td className="px-6 py-4 text-sm text-terra-600">
                        {product.category?.name || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {(() => {
                          const totalImg =
                            product.images_count ?? product.images?.length ?? 0;
                          return (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
                                totalImg > 0
                                  ? 'border border-sand-200/80 bg-sand-100/80 text-terra-800'
                                  : 'border border-amber-200/70 bg-amber-50 text-amber-700'
                              }`}
                            >
                              <ImageIcon className="h-3.5 w-3.5 opacity-70" />
                              <span>
                                {totalImg} {totalImg === 1 ? 'image' : 'images'}
                              </span>
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(product.status.value)}`}
                        >
                          {getStatusLabel(product.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}?return_to=${encodeURIComponent(url)}`}
                            className="rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/admin/products/${product.id}/edit?return_to=${encodeURIComponent(url)}`}
                            className="rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => confirmDelete(product)}
                            className="cursor-pointer rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="shrink-0">
            <Pagination
              links={products.meta.links}
              meta={products.meta}
              className="border-t border-terra-100 px-4 py-3.5 sm:px-6 sm:py-4"
            />
          </div>
        </div>
      </div>

      <Dialog
        open={!!productToDelete}
        onOpenChange={(open) => !open && setProductToDelete(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center">Delete Product</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete product{' '}
              <span className="font-semibold text-terra-900">
                "{productToDelete?.name}"
              </span>
              ? Action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <DialogClose asChild>
              <button
                type="button"
                className="w-full cursor-pointer rounded-xl border border-terra-200 px-4 py-2.5 font-medium text-terra-700 transition-colors hover:bg-terra-50 sm:w-auto"
              >
                Cancel
              </button>
            </DialogClose>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="w-full cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50 sm:w-auto"
            >
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ProductImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
      />

      <ProductBulkImageModal
        isOpen={showBulkImageModal}
        onClose={() => setShowBulkImageModal(false)}
      />
    </AdminLayout>
  );
}
