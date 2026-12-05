<?php

declare(strict_types=1);

use App\Models\Category;
use Illuminate\Foundation\Vite;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    // Disable Vite for testing (frontend not built yet)
    $this->withoutVite();

    // Disable Inertia page existence check (frontend not built yet)
    config(['inertia.testing.ensure_pages_exist' => false]);

    // Create permissions
    Permission::firstOrCreate(['name' => 'view categories', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'create categories', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'edit categories', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'delete categories', 'guard_name' => 'web']);
});

describe('Admin CategoryController', function () {
    it('requires authentication', function () {
        $response = $this->get(route('admin.categories.index'));

        $response->assertRedirect(route('login'));
    });

    it('requires admin role', function () {
        $user = createCustomer();

        $response = $this->actingAs($user)->get(route('admin.categories.index'));

        $response->assertForbidden();
    });

    it('shows categories list for admin', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('view categories');
        // Create root categories (no parent)
        Category::factory()->count(5)->create(['parent_id' => null]);

        $response = $this->actingAs($admin)->get(route('admin.categories.index'));

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Categories/Index')
                ->has('categories.data', 5)
            );
    });

    it('paginates root categories and preserves stats and reorder list', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('view categories');

        for ($i = 1; $i <= 25; $i++) {
            Category::create([
                'name' => sprintf('Category %02d', $i),
                'parent_id' => null,
                'sort_order' => $i,
                'is_active' => true,
            ]);
        }

        $this->actingAs($admin)
            ->get(route('admin.categories.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Categories/Index')
                ->has('categories.data', 20)
                ->where('categories.total', 25)
                ->where('categories.per_page', 20)
                ->where('categories.last_page', 2)
                ->where('stats.total_categories', 25)
                ->has('reorderCategories', 25)
            );

        $this->actingAs($admin)
            ->get(route('admin.categories.index', ['per_page' => 10, 'page' => 2]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Categories/Index')
                ->has('categories.data', 10)
                ->where('categories.current_page', 2)
                ->where('categories.per_page', 10)
                ->where('categories.last_page', 3)
            );
    });

    it('searches and sorts paginated categories', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('view categories');

        $alpha = Category::create(['name' => 'Alpha', 'sort_order' => 1, 'is_active' => true]);
        $beta = Category::create(['name' => 'Beta', 'sort_order' => 2, 'is_active' => true]);
        Category::create(['name' => 'Gamma', 'sort_order' => 3, 'is_active' => true]);
        Category::create([
            'name' => 'Special Child',
            'parent_id' => $beta->id,
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.categories.index', ['search' => 'Special', 'per_page' => 10]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $beta->id)
            );

        $this->actingAs($admin)
            ->get(route('admin.categories.index', ['sort' => 'name_desc', 'per_page' => 10]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('categories.data', 3)
                ->where('categories.data.0.name', 'Gamma')
                ->where('categories.data.1.name', 'Beta')
                ->where('categories.data.2.name', $alpha->name)
            );
    });

    it('shows create category form', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('create categories');

        $response = $this->actingAs($admin)->get(route('admin.categories.create'));

        $response->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/Categories/Create'));
    });

    it('creates new category', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('create categories');

        $response = $this->actingAs($admin)->post(route('admin.categories.store'), [
            'name' => 'Kursi',
            'description' => 'Kategori kursi',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $response->assertRedirect(route('admin.categories.index'))
            ->assertSessionHas('success');

        expect(Category::where('name', 'Kursi')->exists())->toBeTrue();
    });

    it('validates category name is required', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('create categories');

        $response = $this->actingAs($admin)->post(route('admin.categories.store'), [
            'name' => '',
        ]);

        $response->assertSessionHasErrors(['name']);
    });

    it('shows edit category form', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('edit categories');
        $category = Category::factory()->create();

        $response = $this->actingAs($admin)->get(route('admin.categories.edit', $category));

        $response->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Categories/Edit')
                ->has('category')
            );
    });

    it('updates category', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('edit categories');
        $category = Category::factory()->create(['name' => 'Old Name']);

        $response = $this->actingAs($admin)->put(route('admin.categories.update', $category), [
            'name' => 'New Name',
            'description' => 'Updated description',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $response->assertRedirect(route('admin.categories.index'))
            ->assertSessionHas('success');

        expect($category->fresh()->name)->toBe('New Name');
    });

    it('deletes category', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('delete categories');
        $category = Category::factory()->create();

        $response = $this->actingAs($admin)->delete(route('admin.categories.destroy', $category));

        $response->assertRedirect(route('admin.categories.index'))
            ->assertSessionHas('success');

        expect(Category::find($category->id))->toBeNull();
    });

    it('prevents deleting category with products', function () {
        $admin = createAdmin();
        $admin->givePermissionTo('delete categories');
        $category = Category::factory()->hasProducts(3)->create();

        $response = $this->actingAs($admin)->delete(route('admin.categories.destroy', $category));

        $response->assertRedirect(route('admin.categories.index'))
            ->assertSessionHas('error');

        expect(Category::find($category->id))->not->toBeNull();
    });
});
