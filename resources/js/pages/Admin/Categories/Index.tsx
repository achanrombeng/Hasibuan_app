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
import { Head, Link, router } from '@inertiajs/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Filter,
  FolderTree,
  Layers,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  products_count: number;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  parent_id: number | null;
  parent: Category | null;
  children: Category[];
  created_at: string;
}

interface ReorderCategory {
  id: number;
  name: string;
  sort_order: number;
  products_count: number;
  children_count?: number;
}

interface CategoriesIndexProps {
  categories: {
    data: Category[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    per_page: number;
    total: number;
  };
  stats?: {
    total_categories: number;
    total_products: number;
  };
  reorderCategories?: ReorderCategory[];
  filters?: {
    search?: string;
    sort?: 'custom' | 'name_asc' | 'name_desc' | 'newest' | 'oldest';
  };
}

// Component to render categories in tree format
function CategoryTreeItem({
  category,
  level = 0,
  onDeleteClick,
  expandedItems,
  toggleExpand,
}: {
  category: Category;
  level?: number;
  onDeleteClick: (category: Category) => void;
  expandedItems: Set<number>;
  toggleExpand: (id: number) => void;
}) {
  const hasChildren = category.children && category.children.length > 0;
  const isExpanded = expandedItems.has(category.id);

  return (
    <>
      <div
        className={`group flex items-center gap-2.5 rounded-xl border border-terra-100 bg-white p-3 shadow-sm transition-all hover:shadow-md sm:gap-3 sm:p-4 ${
          level > 0 ? 'ml-3 border-l-4 border-l-wood/30 sm:ml-6 md:ml-8' : ''
        }`}
      >
        {/* Expand/Collapse Button */}
        <button
          type="button"
          onClick={() => hasChildren && toggleExpand(category.id)}
          aria-label={
            isExpanded ? 'Collapse subcategories' : 'Expand subcategories'
          }
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors sm:h-8 sm:w-8 ${
            hasChildren
              ? 'cursor-pointer bg-terra-100 text-terra-600 hover:bg-terra-200'
              : 'cursor-default bg-terra-50 text-terra-300'
          }`}
          disabled={!hasChildren}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )
          ) : (
            <Layers className="h-4 w-4" />
          )}
        </button>

        {/* Category Icon */}
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-wood/10 sm:h-10 sm:w-10 sm:rounded-xl">
          {level === 0 ? (
            <FolderTree className="h-4 w-4 text-wood sm:h-5 sm:w-5" />
          ) : (
            <Layers className="h-4 w-4 text-wood sm:h-5 sm:w-5" />
          )}
        </div>

        {/* Category Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h3 className="min-w-0 truncate text-sm font-semibold text-terra-900 sm:text-base">
              {category.name}
            </h3>
            {/* Sort Order Badge */}
            <span className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-600 sm:px-2 sm:text-xs">
              #{category.sort_order ?? 0}
            </span>
            {level === 0 && hasChildren && (
              <span className="shrink-0 rounded-full bg-wood/10 px-2 py-0.5 text-[10px] font-medium text-wood sm:text-xs">
                {category.children.length} sub
              </span>
            )}
            {!category.is_active && (
              <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-600 sm:text-xs">
                Inactive
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-terra-500 sm:text-sm">
              {category.products_count}{' '}
              {category.products_count === 1 ? 'product' : 'products'}
            </p>
            {category.description && (
              <p className="hidden truncate text-sm text-terra-400 md:block">
                • {category.description}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:gap-1 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <Link
            href={`/admin/categories/${category.id}/edit`}
            className="rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100 hover:text-terra-700"
            title="Edit Category"
            aria-label={`Edit ${category.name}`}
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteClick(category);
            }}
            className="cursor-pointer rounded-lg p-2 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Delete Category"
            aria-label={`Delete ${category.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="mt-2 space-y-2">
          {category.children.map((child) => (
            <CategoryTreeItem
              key={child.id}
              category={child}
              level={level + 1}
              onDeleteClick={onDeleteClick}
              expandedItems={expandedItems}
              toggleExpand={toggleExpand}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function CategoriesIndex({
  categories,
  stats,
  reorderCategories,
  filters,
}: CategoriesIndexProps) {
  const serverSearch = filters?.search ?? '';
  const sortBy = filters?.sort ?? 'custom';

  const [search, setSearch] = useState(serverSearch);
  const [prevServerSearch, setPrevServerSearch] = useState(serverSearch);
  if (serverSearch !== prevServerSearch) {
    setPrevServerSearch(serverSearch);
    setSearch(serverSearch);
  }

  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // Reorder Modal State
  const [reorderDialogOpen, setReorderDialogOpen] = useState(false);
  const [reorderList, setReorderList] = useState<ReorderCategory[]>([]);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const categoryData = categories.data;

  const rootCategories = useMemo(() => {
    return categoryData || [];
  }, [categoryData]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const buildQueryParams = (nextSearch: string, nextSort: string) => {
    const params: Record<string, string> = {};
    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextSort && nextSort !== 'custom') params.sort = nextSort;

    const currentParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const perPage = currentParams?.get('per_page');
    if (perPage) params.per_page = perPage;

    return params;
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearch(nextSearch);

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      router.get('/admin/categories', buildQueryParams(nextSearch, sortBy), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
      });
    }, 350);
  };

  const handleSortChange = (
    nextSort: 'custom' | 'name_asc' | 'name_desc' | 'newest' | 'oldest',
  ) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    router.get('/admin/categories', buildQueryParams(search, nextSort), {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    });
  };

  // Initialize reorder list when modal opens
  const openReorderModal = () => {
    const sourceList: ReorderCategory[] =
      reorderCategories ??
      rootCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        sort_order: cat.sort_order,
        products_count: cat.products_count,
        children_count: cat.children?.length ?? 0,
      }));
    const sorted = [...sourceList].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    setReorderList(sorted);
    setReorderDialogOpen(true);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= reorderList.length) return;

    const updated = [...reorderList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    setReorderList(updated);
  };

  const handleSaveOrder = () => {
    setIsSavingOrder(true);
    const payload = reorderList.map((cat, idx) => ({
      id: cat.id,
      sort_order: idx + 1,
    }));

    router.post(
      '/admin/categories/reorder',
      { items: payload },
      {
        preserveScroll: true,
        onFinish: () => {
          setIsSavingOrder(false);
          setReorderDialogOpen(false);
        },
      },
    );
  };

  // Filter and sort categories
  const filteredCategories = useMemo(() => {
    let result = rootCategories;

    if (search) {
      const searchLower = search.toLowerCase();
      const serverFiltered = serverSearch === search;

      const filterCategory = (cat: Category): Category | null => {
        const matchesSelf = cat.name.toLowerCase().includes(searchLower);
        const filteredChildren = cat.children
          .map(filterCategory)
          .filter((c): c is Category => c !== null);

        if (matchesSelf || filteredChildren.length > 0 || serverFiltered) {
          return {
            ...cat,
            children:
              matchesSelf || (serverFiltered && filteredChildren.length === 0)
                ? cat.children
                : filteredChildren,
          };
        }
        return null;
      };

      result = rootCategories
        .map(filterCategory)
        .filter((c): c is Category => c !== null);
    }

    // Recursive sort function
    const sortTree = (cats: Category[]): Category[] => {
      const copy = cats.map((cat) => ({
        ...cat,
        children: cat.children ? sortTree(cat.children) : [],
      }));

      return copy.sort((a, b) => {
        if (sortBy === 'custom') {
          return (a.sort_order ?? 0) - (b.sort_order ?? 0);
        } else if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name, 'en');
        } else if (sortBy === 'name_desc') {
          return b.name.localeCompare(a.name, 'en');
        } else if (sortBy === 'newest') {
          const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id;
          const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id;
          return timeB - timeA;
        } else if (sortBy === 'oldest') {
          const timeA = a.created_at ? new Date(a.created_at).getTime() : a.id;
          const timeB = b.created_at ? new Date(b.created_at).getTime() : b.id;
          return timeA - timeB;
        }
        return 0;
      });
    };

    return result.map((cat) => ({
      ...cat,
      children: cat.children ? sortTree(cat.children) : [],
    }));
  }, [rootCategories, search, serverSearch, sortBy]);

  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!categoryToDelete || (categoryToDelete.products_count || 0) > 0) return;

    setIsDeleting(true);
    router.delete(`/admin/categories/${categoryToDelete.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      },
      onFinish: () => {
        setIsDeleting(false);
      },
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const totalCategories = stats?.total_categories ?? categoryData.length;
  const totalProductsCount =
    stats?.total_products ??
    categoryData.reduce((acc, cat) => acc + (cat.products_count || 0), 0);

  return (
    <AdminLayout
      breadcrumbs={[{ title: 'Categories', href: '/admin/categories' }]}
    >
      <Head title="Manage Product Categories" />

      <div className="flex flex-col gap-4 lg:h-[calc(100dvh-9rem)] lg:gap-6">
        {/* Fixed Top Section */}
        <div className="shrink-0 space-y-4 lg:space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
                Manage Categories
              </h1>
              <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
                Manage names, photos, and order of product categories in your
                store
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={openReorderModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-medium whitespace-nowrap text-neutral-700 shadow-sm transition-all hover:border-neutral-400 hover:bg-neutral-50 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-neutral-900 sm:h-4 sm:w-4" />
                <span>Reorder Categories</span>
              </button>
              <Link
                href="/admin/categories/create"
                className="inline-flex items-center gap-1.5 rounded-xl bg-wood-dark px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white shadow-sm transition-all hover:bg-wood sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <Plus className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>Add Category</span>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Total Categories */}
            <div className="rounded-2xl border border-terra-100 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-terra-100 sm:h-10 sm:w-10 sm:rounded-xl">
                  <Layers className="h-4 w-4 text-terra-600 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-terra-900 sm:text-2xl">
                    {totalCategories}
                  </p>
                  <p className="truncate text-[11px] text-terra-500 sm:text-sm">
                    Total Categories
                  </p>
                </div>
              </div>
            </div>

            {/* Total Products Linked */}
            <div className="rounded-2xl border border-terra-100 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-wood/10 sm:h-10 sm:w-10 sm:rounded-xl">
                  <Package className="h-4 w-4 text-wood sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-terra-900 sm:text-2xl">
                    {totalProductsCount}
                  </p>
                  <p className="truncate text-[11px] text-terra-500 sm:text-sm">
                    Total Linked Products
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-3 shadow-sm sm:p-3.5">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/50 py-2.5 pr-4 pl-10 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-wood focus:bg-white focus:ring-2 focus:ring-wood/20 focus:outline-none sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <div className="relative flex w-full items-center sm:inline-flex sm:w-auto">
                  <Filter className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-600" />
                  <select
                    aria-label="Sort by"
                    value={sortBy}
                    onChange={(e) =>
                      handleSortChange(
                        e.target.value as
                          | 'custom'
                          | 'name_asc'
                          | 'name_desc'
                          | 'newest'
                          | 'oldest',
                      )
                    }
                    className="w-full cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-white py-2.5 pr-8 pl-9.5 text-base font-medium text-neutral-700 shadow-sm transition-colors hover:bg-neutral-50 focus:border-wood focus:ring-2 focus:ring-wood/20 focus:outline-none sm:w-auto sm:text-sm"
                  >
                    <option value="custom">Custom Order</option>
                    <option value="name_asc">Name (A-Z)</option>
                    <option value="name_desc">Name (Z-A)</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Scrollable Categories List */}
        <div className="space-y-2.5 sm:space-y-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {filteredCategories.map((category) => (
            <CategoryTreeItem
              key={category.id}
              category={category}
              onDeleteClick={handleDeleteClick}
              expandedItems={expandedItems}
              toggleExpand={toggleExpand}
            />
          ))}

          {filteredCategories.length === 0 && (
            <div className="rounded-2xl border border-terra-100 bg-white p-8 text-center shadow-sm sm:p-12">
              <Layers className="mx-auto mb-3 h-10 w-10 text-terra-300 sm:mb-4 sm:h-12 sm:w-12" />
              <h3 className="text-base font-medium text-terra-900 sm:text-lg">
                No categories found
              </h3>
              <p className="mt-1 text-xs text-terra-500 sm:text-sm">
                {search
                  ? 'No categories matched your search'
                  : 'Get started by adding a new category'}
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        <Pagination
          paginator={categories}
          className="shrink-0 rounded-2xl border border-terra-100 bg-white px-4 py-3.5 shadow-sm sm:px-6"
        />
      </div>

      {/* Reorder Categories Modal */}
      <Dialog open={reorderDialogOpen} onOpenChange={setReorderDialogOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-[calc(100%-1.5rem)] flex-col p-4 sm:max-w-xl sm:p-6">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-neutral-900 sm:h-5 sm:w-5" />
              <span>Reorder Categories (Navbar &amp; List)</span>
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Use the up (▲) and down (▼) arrow buttons to arrange category
              display order. This directly affects the navbar dropdown menu and
              shop catalog.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-2 overflow-y-auto py-2 pr-1">
            {reorderList.map((cat, idx) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 transition-all hover:border-neutral-300 hover:bg-white sm:gap-3 sm:p-3.5"
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-900/15 text-xs font-bold text-neutral-900">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 truncate">
                    <p className="truncate text-sm font-semibold text-neutral-900 sm:text-base">
                      {cat.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {cat.products_count}{' '}
                      {cat.products_count === 1 ? 'product' : 'products'}
                      {cat.children_count && cat.children_count > 0
                        ? ` • ${cat.children_count} subcategories`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, 'up')}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
                    title="Move Up"
                    aria-label={`Move ${cat.name} up`}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === reorderList.length - 1}
                    onClick={() => moveItem(idx, 'down')}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
                    title="Move Down"
                    aria-label={`Move ${cat.name} down`}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="mt-4 gap-2 border-t border-neutral-100 pt-3">
            <DialogClose asChild>
              <button
                type="button"
                className="w-full cursor-pointer rounded-xl border border-neutral-300 px-4 py-2.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:w-auto"
              >
                Cancel
              </button>
            </DialogClose>
            <button
              type="button"
              onClick={handleSaveOrder}
              disabled={isSavingOrder}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 font-medium text-white shadow-sm transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50 sm:w-auto"
            >
              <Check className="h-4 w-4" />
              {isSavingOrder ? 'Saving...' : 'Save New Order'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-[calc(100%-1.5rem)] p-4 sm:max-w-md sm:p-6">
          <DialogHeader>
            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                (categoryToDelete?.products_count || 0) > 0
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              <AlertTriangle className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center">
              {(categoryToDelete?.products_count || 0) > 0
                ? 'Category Cannot Be Deleted'
                : 'Delete Category'}
            </DialogTitle>
            <DialogDescription className="text-center">
              {(categoryToDelete?.products_count || 0) > 0 ? (
                <>
                  Category{' '}
                  <span className="font-semibold text-terra-900">
                    "{categoryToDelete?.name}"
                  </span>{' '}
                  still has products linked to it.
                </>
              ) : (
                <>
                  Are you sure you want to delete category{' '}
                  <span className="font-semibold text-terra-900">
                    "{categoryToDelete?.name}"
                  </span>
                  ? This action cannot be undone.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {categoryToDelete && (categoryToDelete.products_count || 0) > 0 && (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 sm:p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div className="min-w-0 text-xs sm:text-sm">
                  <p className="font-semibold text-amber-900">
                    Contains {categoryToDelete.products_count}{' '}
                    {categoryToDelete.products_count === 1
                      ? 'Product'
                      : 'Products'}
                  </p>
                  <p className="mt-1 leading-relaxed text-amber-800">
                    To maintain catalog integrity, categories with linked
                    products cannot be deleted. Please reassign products to
                    another category or delete the products first.
                  </p>
                </div>
              </div>
              <div className="border-t border-amber-200/60 pt-2">
                <Link
                  href={`/admin/products?category=${categoryToDelete.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-950"
                >
                  <Package className="h-3.5 w-3.5 shrink-0" />
                  Manage {categoryToDelete.products_count} Related Products →
                </Link>
              </div>
            </div>
          )}

          {categoryToDelete &&
            (categoryToDelete.products_count || 0) === 0 &&
            categoryToDelete.children &&
            categoryToDelete.children.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <p className="text-xs text-red-800 sm:text-sm">
                  <strong>Warning:</strong> This category has{' '}
                  {categoryToDelete.children.length} sub-categories that will
                  also be deleted.
                </p>
              </div>
            )}

          <DialogFooter className="mt-4 gap-2">
            {(categoryToDelete?.products_count || 0) > 0 ? (
              <DialogClose asChild>
                <button
                  type="button"
                  className="w-full cursor-pointer rounded-xl bg-neutral-900 px-4 py-2.5 font-medium text-white transition-colors hover:bg-neutral-800 sm:w-auto"
                >
                  Understood & Close
                </button>
              </DialogClose>
            ) : (
              <>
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
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="w-full cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50 sm:w-auto"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
