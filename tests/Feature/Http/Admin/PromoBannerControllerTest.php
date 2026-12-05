<?php

declare(strict_types=1);

use App\Models\PromoBanner;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->withoutVite();
    config(['inertia.testing.ensure_pages_exist' => false]);
    Permission::firstOrCreate(['name' => 'manage settings', 'guard_name' => 'web']);
});

describe('Admin PromoBannerController', function () {
    it('requires authentication', function () {
        $this->get(route('admin.promo-banners.index'))
            ->assertRedirect(route('login'));
    });

    it('requires admin role with manage settings permission', function () {
        $user = createCustomer();

        $this->actingAs($user)
            ->get(route('admin.promo-banners.index'))
            ->assertForbidden();
    });

    it('paginates promo banners and preserves stats across all pages', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('manage settings');

        for ($i = 1; $i <= 25; $i++) {
            PromoBanner::create([
                'title' => sprintf('Promo %02d', $i),
                'description' => 'Special offer '.$i,
                'cta_text' => 'Shop Now',
                'cta_link' => '/shop/products',
                'icon' => 'percent',
                'bg_gradient' => 'from-teal-700 to-teal-900',
                'display_type' => $i <= 15 ? 'banner' : 'popup',
                'is_active' => true,
                'priority' => $i,
                'starts_at' => $i <= 5 ? now()->addDays(2) : null,
                'ends_at' => null,
            ]);
        }

        $this->actingAs($admin)
            ->get(route('admin.promo-banners.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/PromoBanners/Index')
                ->has('promoBanners.data', 20)
                ->where('promoBanners.meta.total', 25)
                ->where('promoBanners.meta.per_page', 20)
                ->where('promoBanners.meta.last_page', 2)
                ->where('stats.total', 25)
                ->where('stats.active', 20)
                ->where('stats.scheduled', 5)
            );

        $this->actingAs($admin)
            ->get(route('admin.promo-banners.index', ['per_page' => 10, 'page' => 3]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/PromoBanners/Index')
                ->has('promoBanners.data', 5)
                ->where('promoBanners.meta.current_page', 3)
                ->where('promoBanners.meta.per_page', 10)
                ->where('promoBanners.meta.last_page', 3)
            );
    });

    it('filters paginated promo banners by search, display_type, and status and clamps per_page', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('manage settings');

        PromoBanner::create([
            'title' => 'Summer Sale',
            'description' => 'Outdoor teak discounts',
            'display_type' => 'banner',
            'is_active' => true,
            'priority' => 10,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->addDay(),
        ]);

        PromoBanner::create([
            'title' => 'Upcoming Winter Promo',
            'description' => 'Coming soon',
            'display_type' => 'popup',
            'is_active' => true,
            'priority' => 5,
            'starts_at' => now()->addDays(3),
            'ends_at' => now()->addDays(10),
        ]);

        PromoBanner::create([
            'title' => 'Old Flash Sale',
            'description' => 'Ended promo',
            'display_type' => 'both',
            'is_active' => true,
            'priority' => 1,
            'starts_at' => now()->subDays(10),
            'ends_at' => now()->subDay(),
        ]);

        $this->actingAs($admin)
            ->get(route('admin.promo-banners.index', [
                'search' => 'Winter',
                'display_type' => 'popup',
                'status' => 'scheduled',
                'per_page' => 10,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('promoBanners.data', 1)
                ->where('promoBanners.data.0.title', 'Upcoming Winter Promo')
                ->where('stats.total', 3)
            );

        $this->actingAs($admin)
            ->get(route('admin.promo-banners.index', ['status' => 'expired']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('promoBanners.data', 1)
                ->where('promoBanners.data.0.title', 'Old Flash Sale')
            );

        $this->actingAs($admin)
            ->get(route('admin.promo-banners.index', ['per_page' => 0]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('promoBanners.data', 1)
                ->where('promoBanners.meta.per_page', 1)
                ->where('promoBanners.meta.total', 3)
            );
    });
});
