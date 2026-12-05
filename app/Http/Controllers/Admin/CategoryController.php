<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Category\CreateCategoryAction;
use App\Actions\Category\DeleteCategoryAction;
use App\Actions\Category\UpdateCategoryAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryStoreRequest;
use App\Http\Requests\Admin\CategoryUpdateRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Pagination\Paginator;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller implements HasMiddleware
{
    /** @return array<int, Middleware> */
    public static function middleware(): array
    {
        return [
            new Middleware('permission:view categories', only: ['index', 'show']),
            new Middleware('permission:create categories', only: ['create', 'store']),
            new Middleware('permission:edit categories', only: ['edit', 'update', 'reorder']),
            new Middleware('permission:delete categories', only: ['destroy']),
        ];
    }

    public function reorder(Request $request): RedirectResponse
    {
        $request->validate([
            'items' => ['required', 'array'],
            'items.*.id' => ['required', 'integer', 'exists:categories,id'],
            'items.*.sort_order' => ['required', 'integer'],
        ]);

        foreach ($request->input('items') as $item) {
            Category::where('id', $item['id'])->update(['sort_order' => $item['sort_order']]);
        }

        Cache::forget('featured_categories_navbar.id');
        Cache::forget('featured_categories_navbar.en');

        return back()->with('success', 'Category order updated successfully.');
    }

    public function index(Request $request): Response
    {
        $perPage = max(1, min($request->integer('per_page', 20), 100));
        $search = trim((string) $request->input('search', ''));
        $sort = (string) $request->input('sort', 'custom');

        if (! in_array($sort, ['custom', 'name_asc', 'name_desc', 'newest', 'oldest'], true)) {
            $sort = 'custom';
        }

        $baseQuery = Category::whereNull('parent_id');

        if ($search !== '') {
            $like = '%'.mb_strtolower($search, 'UTF-8').'%';
            $baseQuery->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(name) LIKE ?', [$like])
                    ->orWhereHas('children', function (Builder $childQuery) use ($like) {
                        $childQuery->whereRaw('LOWER(name) LIKE ?', [$like]);
                    });
            });
        }

        $categories = $this->paginateRootCategories($baseQuery, $sort, $perPage)
            ->through(fn (Category $category) => $this->formatCategoryForIndex($category));

        $rootCategoryIds = Category::whereNull('parent_id')->pluck('id');
        $allCategoryIds = Category::whereIn('id', $rootCategoryIds)
            ->orWhereIn('parent_id', $rootCategoryIds)
            ->pluck('id');

        $stats = [
            'total_categories' => $rootCategoryIds->count(),
            'total_products' => Product::whereIn('category_id', $allCategoryIds)->count(),
        ];

        $reorderCategories = Category::whereNull('parent_id')
            ->with(['children' => fn ($q) => $q->withCount('products')])
            ->withCount(['products', 'children'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (Category $category): array {
                /** @var Collection<int, Category> $children */
                $children = $category->children;

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'sort_order' => $category->sort_order,
                    'products_count' => (int) $category->getAttribute('products_count')
                        + $children->sum(fn (Model $child): int => (int) $child->getAttribute('products_count')),
                    'children_count' => (int) $category->getAttribute('children_count'),
                ];
            })
            ->values()
            ->all();

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories,
            'stats' => $stats,
            'reorderCategories' => $reorderCategories,
            'filters' => [
                'search' => $search,
                'sort' => $sort,
            ],
        ]);
    }

    /**
     * @param  Builder<Category>  $baseQuery
     * @return LengthAwarePaginator<int, Category>
     */
    private function paginateRootCategories(Builder $baseQuery, string $sort, int $perPage): LengthAwarePaginator
    {
        $withRelations = [
            'children' => fn ($query) => $query->withCount('products')->orderBy('sort_order'),
        ];

        if ($sort === 'name_asc' || $sort === 'name_desc') {
            $matching = (clone $baseQuery)->get(['id', 'name']);
            $sorted = $sort === 'name_desc'
                ? $matching->sortByDesc(fn (Category $category) => mb_strtolower($category->name, 'UTF-8'), SORT_NATURAL)->values()
                : $matching->sortBy(fn (Category $category) => mb_strtolower($category->name, 'UTF-8'), SORT_NATURAL)->values();

            $total = $sorted->count();
            $page = max(1, Paginator::resolveCurrentPage());
            $pageIds = $sorted->slice(($page - 1) * $perPage, $perPage)->pluck('id')->all();

            $items = empty($pageIds)
                ? collect()
                : Category::whereIn('id', $pageIds)
                    ->with($withRelations)
                    ->withCount('products')
                    ->get()
                    ->sortBy(fn (Category $category) => array_search($category->id, $pageIds, true))
                    ->values();

            return (new LengthAwarePaginator(
                $items,
                $total,
                $perPage,
                $page,
                [
                    'path' => Paginator::resolveCurrentPath(),
                    'pageName' => 'page',
                ]
            ))->onEachSide(1)->withQueryString();
        }

        $query = (clone $baseQuery)
            ->with($withRelations)
            ->withCount('products');

        match ($sort) {
            'newest' => $query->orderByDesc('created_at')->orderByDesc('id'),
            'oldest' => $query->orderBy('created_at')->orderBy('id'),
            default => $query->orderBy('sort_order')->orderBy('id'),
        };

        return $query->paginate($perPage)->onEachSide(1)->withQueryString();
    }

    /** @return array<string, mixed> */
    private function formatCategoryForIndex(Category $category): array
    {
        /** @var Collection<int, Model> $children */
        $children = $category->children;
        $childrenProductsCount = $children->sum(
            fn (Model $child): int => (int) $child->getAttribute('products_count')
        );
        $totalProductsCount = (int) $category->getAttribute('products_count') + $childrenProductsCount;

        return [
            'id' => $category->id,
            'parent_id' => $category->parent_id,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'image_url' => $category->image_url,
            'is_active' => $category->is_active,
            'is_featured' => $category->is_featured,
            'sort_order' => $category->sort_order,
            'products_count' => $totalProductsCount,
            'children' => $children->map(function (Model $child): array {
                /** @var Category $child */
                return [
                    'id' => $child->id,
                    'parent_id' => $child->parent_id,
                    'name' => $child->name,
                    'slug' => $child->slug,
                    'description' => $child->description,
                    'image_url' => $child->image_url,
                    'is_active' => $child->is_active,
                    'is_featured' => $child->is_featured,
                    'sort_order' => $child->sort_order,
                    'products_count' => (int) $child->getAttribute('products_count'),
                    'children' => [],
                ];
            })->values()->all(),
            'created_at' => $category->created_at?->toISOString(),
        ];
    }

    public function create(): Response
    {
        $parentCategories = Category::whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Categories/Create', [
            'parentCategories' => CategoryResource::collection($parentCategories)->resolve(),
        ]);
    }

    public function store(CategoryStoreRequest $request, CreateCategoryAction $action): RedirectResponse
    {
        $action->execute(
            $request->validated(),
            $request->file('image')
        );

        return redirect()
            ->route('admin.categories.index')
            ->with('success', __('messages.category_created'));
    }

    public function edit(Category $category): Response
    {
        $parentCategories = Category::whereNull('parent_id')
            ->where('id', '!=', $category->id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Categories/Edit', [
            'category' => (new CategoryResource($category))->resolve(),
            'parentCategories' => CategoryResource::collection($parentCategories)->resolve(),
        ]);
    }

    public function update(
        CategoryUpdateRequest $request,
        Category $category,
        UpdateCategoryAction $action
    ): RedirectResponse {
        $action->execute(
            $category,
            $request->validated(),
            $request->file('image')
        );

        return redirect()
            ->route('admin.categories.index')
            ->with('success', __('messages.category_updated'));
    }

    public function destroy(Category $category, DeleteCategoryAction $action): RedirectResponse
    {
        try {
            $action->execute($category);

            return redirect()
                ->route('admin.categories.index')
                ->with('success', __('messages.category_deleted'));
        } catch (\InvalidArgumentException $e) {
            return redirect()
                ->route('admin.categories.index')
                ->with('error', $e->getMessage());
        }
    }
}
