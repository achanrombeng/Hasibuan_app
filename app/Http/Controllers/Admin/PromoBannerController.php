<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\PromoBanner\CreatePromoBannerAction;
use App\Actions\PromoBanner\DeletePromoBannerAction;
use App\Actions\PromoBanner\UpdatePromoBannerAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PromoBannerStoreRequest;
use App\Http\Requests\Admin\PromoBannerUpdateRequest;
use App\Http\Resources\PromoBannerResource;
use App\Models\PromoBanner;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Inertia\Response;

class PromoBannerController extends Controller implements HasMiddleware
{
    /** @return array<int, Middleware> */
    public static function middleware(): array
    {
        return [
            new Middleware('permission:manage settings'),
        ];
    }

    public function index(Request $request): Response
    {
        $perPage = max(1, min($request->integer('per_page', 20), 100));
        $search = trim((string) $request->input('search', ''));
        $displayType = (string) $request->input('display_type', 'all');
        $status = (string) $request->input('status', 'all');

        if (! in_array($displayType, ['all', 'banner', 'popup', 'both'], true)) {
            $displayType = 'all';
        }

        if (! in_array($status, ['all', 'active', 'scheduled', 'expired'], true)) {
            $status = 'all';
        }

        $query = PromoBanner::query();

        if ($search !== '') {
            $like = '%'.mb_strtolower($search, 'UTF-8').'%';
            $query->where(function (Builder $q) use ($like) {
                $q->whereRaw('LOWER(title) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$like]);
            });
        }

        if ($displayType !== 'all') {
            $query->where('display_type', $displayType);
        }

        if ($status === 'active') {
            $query->active();
        } elseif ($status === 'scheduled') {
            $query->where('is_active', true)
                ->whereNotNull('starts_at')
                ->where('starts_at', '>', now());
        } elseif ($status === 'expired') {
            $query->where('is_active', true)
                ->where(function (Builder $q) {
                    $q->whereNull('starts_at')
                        ->orWhere('starts_at', '<=', now());
                })
                ->whereNotNull('ends_at')
                ->where('ends_at', '<', now());
        }

        $promoBanners = $query->ordered()
            ->latest()
            ->paginate($perPage)
            ->onEachSide(1)
            ->withQueryString();

        $stats = [
            'total' => PromoBanner::count(),
            'active' => PromoBanner::active()->count(),
            'scheduled' => PromoBanner::where('is_active', true)
                ->whereNotNull('starts_at')
                ->where('starts_at', '>', now())
                ->count(),
        ];

        return Inertia::render('Admin/PromoBanners/Index', [
            'promoBanners' => PromoBannerResource::collection($promoBanners),
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'display_type' => $displayType,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/PromoBanners/Create');
    }

    public function store(PromoBannerStoreRequest $request, CreatePromoBannerAction $action): RedirectResponse
    {
        $action->execute($request->validated());

        return redirect()
            ->route('admin.promo-banners.index')
            ->with('success', __('messages.promo_banner_created'));
    }

    public function edit(PromoBanner $promoBanner): Response
    {
        return Inertia::render('Admin/PromoBanners/Edit', [
            'promoBanner' => (new PromoBannerResource($promoBanner))->resolve(),
        ]);
    }

    public function update(
        PromoBannerUpdateRequest $request,
        PromoBanner $promoBanner,
        UpdatePromoBannerAction $action
    ): RedirectResponse {
        $action->execute($promoBanner, $request->validated());

        return redirect()
            ->route('admin.promo-banners.index')
            ->with('success', __('messages.promo_banner_updated'));
    }

    public function destroy(PromoBanner $promoBanner, DeletePromoBannerAction $action): RedirectResponse
    {
        $action->execute($promoBanner);

        return redirect()
            ->route('admin.promo-banners.index')
            ->with('success', __('messages.promo_banner_deleted'));
    }

    public function toggleActive(PromoBanner $promoBanner): JsonResponse
    {
        $promoBanner->update([
            'is_active' => ! $promoBanner->is_active,
        ]);

        return response()->json([
            'success' => true,
            'is_active' => $promoBanner->is_active,
            'message' => $promoBanner->is_active
                ? __('messages.promo_banner_activated')
                : __('messages.promo_banner_deactivated'),
        ]);
    }
}
