<?php

declare(strict_types=1);

use App\Models\DealerInquiry;

beforeEach(function () {
    $this->withoutVite();
    config(['inertia.testing.ensure_pages_exist' => false]);
});

describe('Admin DealerInquiryController', function () {
    it('requires authentication', function () {
        $this->get(route('admin.dealer-inquiries.index'))
            ->assertRedirect(route('login'));
    });

    it('requires admin role', function () {
        $user = createCustomer();

        $this->actingAs($user)
            ->get(route('admin.dealer-inquiries.index'))
            ->assertForbidden();
    });

    it('paginates dealer inquiries with default and custom per_page', function () {
        $admin = createAdmin();

        for ($i = 1; $i <= 25; $i++) {
            DealerInquiry::create([
                'name' => sprintf('Dealer %02d', $i),
                'email' => sprintf('dealer%02d@example.com', $i),
                'phone' => '081234567890',
                'message' => 'Interested in partnership '.$i,
                'status' => $i <= 15 ? 'new' : 'resolved',
            ]);
        }

        $this->actingAs($admin)
            ->get(route('admin.dealer-inquiries.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/DealerInquiries/Index')
                ->has('inquiries.data', 20)
                ->where('inquiries.total', 25)
                ->where('inquiries.per_page', 20)
                ->where('inquiries.last_page', 2)
                ->where('stats.total', 25)
                ->where('stats.new', 15)
                ->where('stats.resolved', 10)
            );

        $this->actingAs($admin)
            ->get(route('admin.dealer-inquiries.index', ['per_page' => 10, 'page' => 3]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/DealerInquiries/Index')
                ->has('inquiries.data', 5)
                ->where('inquiries.current_page', 3)
                ->where('inquiries.per_page', 10)
                ->where('inquiries.last_page', 3)
            );
    });

    it('filters paginated dealer inquiries by search and status and clamps per_page', function () {
        $admin = createAdmin();

        DealerInquiry::create([
            'name' => 'Studio Jakarta',
            'email' => 'jakarta@example.com',
            'message' => 'Looking for outdoor catalog',
            'status' => 'new',
        ]);
        DealerInquiry::create([
            'name' => 'Studio Bali',
            'email' => 'bali@example.com',
            'message' => 'Hotel project inquiry',
            'status' => 'contacted',
        ]);
        DealerInquiry::create([
            'name' => 'Studio Surabaya',
            'email' => 'surabaya@example.com',
            'message' => 'Resort order',
            'status' => 'contacted',
        ]);

        $this->actingAs($admin)
            ->get(route('admin.dealer-inquiries.index', [
                'search' => 'Bali',
                'status' => 'contacted',
                'per_page' => 10,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('inquiries.data', 1)
                ->where('inquiries.data.0.name', 'Studio Bali')
                ->where('stats.total', 3)
            );

        $this->actingAs($admin)
            ->get(route('admin.dealer-inquiries.index', ['per_page' => 0]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('inquiries.data', 1)
                ->where('inquiries.per_page', 1)
                ->where('inquiries.total', 3)
            );
    });
});
