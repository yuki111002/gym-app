<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StoreAndOrdersTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_populates_merch_and_supplement_products_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $firstCount = Product::count();

        $this->assertSame(6, $firstCount);
        foreach (Product::all() as $product) {
            $this->assertNotNull($product->image_url);
            $this->assertStringStartsWith('/images/products/', $product->image_url);
        }

        // Simulate legacy seeded row missing image_url and confirm re-seeding backfills it safely.
        Product::where('name', 'Gym Bro Oversized Pump Tee')->update(['image_url' => null]);

        $this->seed(DatabaseSeeder::class);
        $secondCount = Product::count();

        $this->assertSame($firstCount, $secondCount);
        $this->assertSame(
            '/images/products/oversized-pump-tee.webp',
            Product::where('name', 'Gym Bro Oversized Pump Tee')->value('image_url'),
        );
        $this->assertGreaterThanOrEqual(3, Product::where('category', 'merch')->count());
        $this->assertGreaterThanOrEqual(3, Product::where('category', 'supplement')->count());
    }

    public function test_seeded_products_use_php_peso_prices_and_formatted_payloads_without_dollar_signs(): void
    {
        $this->seed(DatabaseSeeder::class);

        $expected = [
            'Gym Bro Oversized Pump Tee' => [85000, '₱850.00'],
            'Heavy-Duty Lifting Straps' => [45000, '₱450.00'],
            'High-Waist Performance Leggings' => [125000, '₱1,250.00'],
            'Creatine Monohydrate 300g' => [95000, '₱950.00'],
            'High-Stim Pre-Workout' => [135000, '₱1,350.00'],
            'Whey Protein Isolate' => [245000, '₱2,450.00'],
        ];

        foreach ($expected as $name => [$cents, $formatted]) {
            $product = Product::where('name', $name)->first();
            $this->assertNotNull($product, "Missing seeded product: {$name}");
            $this->assertSame($cents, $product->price_cents, "Unexpected peso price_cents for {$name}");
            $this->assertSame($formatted, Product::formatPhp($product->price_cents));
        }

        $response = $this->get('/store');
        $response->assertOk();
        $payload = (string) json_encode($response->viewData('page')['props'], JSON_UNESCAPED_UNICODE);
        $this->assertStringContainsString('₱850.00', $payload);
        $this->assertStringContainsString('₱2,450.00', $payload);
        $this->assertStringNotContainsString('$', $payload);
    }

    public function test_public_visitors_can_browse_active_products_and_filter_by_category(): void
    {
        Product::create([
            'name' => 'Oversized Pump Tee',
            'category' => 'merch',
            'description' => 'Heavyweight cotton',
            'price_cents' => 3200,
            'stock' => 20,
            'variant' => 'Black / L',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Creatine Monohydrate',
            'category' => 'supplement',
            'description' => '300g micronized',
            'price_cents' => 2900,
            'stock' => 15,
            'variant' => 'Unflavored',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Discontinued Tank',
            'category' => 'merch',
            'price_cents' => 1500,
            'stock' => 5,
            'is_active' => false,
        ]);

        $this->get('/store')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Index')
                ->where('auth.user', null)
                ->has('products', 2)
            );

        $this->get('/store?category=merch')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Index')
                ->has('products', 1)
                ->where('products.0.name', 'Oversized Pump Tee')
                ->where('products.0.category', 'merch')
            );

        $this->get('/store?category=supplement')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Index')
                ->has('products', 1)
                ->where('products.0.name', 'Creatine Monohydrate')
                ->where('products.0.category', 'supplement')
            );

        $this->get('/products')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Index')
                ->has('products', 2)
                ->where('products.0.image_url', fn ($url) => is_string($url) && str_starts_with($url, '/images/products/'))
            );
    }

    public function test_shared_cart_count_updates_across_member_pages_from_session(): void
    {
        $member = User::factory()->create();
        $product = Product::create([
            'name' => 'Gym Bro Oversized Pump Tee',
            'category' => 'merch',
            'price_cents' => 3200,
            'stock' => 10,
            'is_active' => true,
        ]);

        $this->actingAs($member)
            ->post('/cart/items', ['product_id' => $product->id, 'quantity' => 3])
            ->assertRedirect();

        foreach (['/dashboard', '/orders', '/packages', '/store'] as $uri) {
            $this->actingAs($member)
                ->get($uri)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->where('cart_count', 3)
                );
        }
    }

    public function test_member_can_add_to_cart_and_checkout_decrementing_stock(): void
    {
        $member = User::factory()->create(['password' => 'password']);

        $tee = Product::create([
            'name' => 'Oversized Pump Tee',
            'category' => 'merch',
            'price_cents' => 3200,
            'stock' => 5,
            'variant' => 'Black / L',
            'is_active' => true,
        ]);

        $creatine = Product::create([
            'name' => 'Creatine 300g',
            'category' => 'supplement',
            'price_cents' => 2900,
            'stock' => 10,
            'variant' => 'Unflavored',
            'is_active' => true,
        ]);

        $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
        ])->assertRedirect('/dashboard');

        $this->post('/cart/items', ['product_id' => $tee->id, 'quantity' => 2])
            ->assertRedirect();

        $this->post('/cart/items', ['product_id' => $creatine->id, 'quantity' => 1])
            ->assertRedirect()
            ->assertSessionHas('status', 'Added Creatine 300g to your cart.');

        $this->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Cart')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Added Creatine 300g to your cart.')
                ->has('items', 2)
                ->where('total_cents', 9300)
            );

        $this->post('/orders', [
            'selected_product_ids' => [$tee->id, $creatine->id],
        ])->assertRedirect('/orders')
            ->assertSessionHas('status', 'Order placed! Pay at the front desk to complete pickup.');

        $order = Order::where('user_id', $member->id)->first();
        $this->assertNotNull($order);
        $this->assertSame(9300, $order->total_cents);
        $this->assertSame('pending', $order->status);

        $this->assertSame(2, OrderItem::where('order_id', $order->id)->count());
        $this->assertSame(3, $tee->fresh()->stock);
        $this->assertSame(9, $creatine->fresh()->stock);

        $this->get('/orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Index')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Order placed! Pay at the front desk to complete pickup.')
                ->has('orders', 1)
                ->where('orders.0.total_cents', 9300)
                ->where('orders.0.status', 'pending')
            );

        $this->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Cart')
                ->has('items', 0)
            );
    }

    public function test_selective_cart_checkout_orders_only_selected_items_and_keeps_unselected_in_cart(): void
    {
        $member = User::factory()->create(['password' => 'password']);

        $productA = Product::create([
            'name' => 'Gym Bro Oversized Pump Tee',
            'category' => 'merch',
            'price_cents' => 85000,
            'stock' => 10,
            'variant' => 'Black / L',
            'is_active' => true,
        ]);

        $productB = Product::create([
            'name' => 'Heavy-Duty Lifting Straps',
            'category' => 'merch',
            'price_cents' => 45000,
            'stock' => 8,
            'variant' => 'One Size',
            'is_active' => true,
        ]);

        $this->actingAs($member)
            ->post('/cart/items', ['product_id' => $productA->id, 'quantity' => 2])
            ->assertRedirect();

        $this->actingAs($member)
            ->post('/cart/items', ['product_id' => $productB->id, 'quantity' => 1])
            ->assertRedirect();

        $this->actingAs($member)
            ->post('/orders', ['selected_product_ids' => [$productA->id]])
            ->assertRedirect('/orders');

        $order = Order::where('user_id', $member->id)->first();
        $this->assertNotNull($order);
        $this->assertSame(170000, $order->total_cents);

        $orderItems = OrderItem::where('order_id', $order->id)->get();
        $this->assertCount(1, $orderItems);
        $this->assertSame($productA->id, $orderItems->first()->product_id);
        $this->assertSame(2, $orderItems->first()->quantity);

        $this->assertSame(8, $productA->fresh()->stock);
        $this->assertSame(8, $productB->fresh()->stock);

        $this->actingAs($member)
            ->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Cart')
                ->where('cart_count', 1)
                ->has('items', 1)
                ->where('items.0.product_id', $productB->id)
                ->where('total_cents', 45000)
            );
    }

    public function test_checkout_rejects_empty_or_non_cart_selected_product_ids(): void
    {
        $member = User::factory()->create();

        $inCart = Product::create([
            'name' => 'Creatine Monohydrate 300g',
            'category' => 'supplement',
            'price_cents' => 95000,
            'stock' => 10,
            'is_active' => true,
        ]);

        $notInCart = Product::create([
            'name' => 'Whey Protein Isolate',
            'category' => 'supplement',
            'price_cents' => 245000,
            'stock' => 5,
            'is_active' => true,
        ]);

        $this->actingAs($member)
            ->post('/cart/items', ['product_id' => $inCart->id, 'quantity' => 1])
            ->assertRedirect();

        $this->actingAs($member)
            ->post('/orders', ['selected_product_ids' => []])
            ->assertSessionHasErrors('selected_product_ids');

        $this->actingAs($member)
            ->post('/orders', ['selected_product_ids' => [$notInCart->id]])
            ->assertSessionHasErrors('selected_product_ids');

        $this->assertSame(0, Order::where('user_id', $member->id)->count());
        $this->assertSame(10, $inCart->fresh()->stock);
        $this->assertSame(5, $notInCart->fresh()->stock);
    }

    public function test_checkout_rejects_out_of_stock_quantities_and_rolls_back_atomically(): void
    {
        $member = User::factory()->create();
        $p1 = Product::create([
            'name' => 'Lifting Straps',
            'category' => 'merch',
            'price_cents' => 1800,
            'stock' => 5,
            'is_active' => true,
        ]);
        $p2 = Product::create([
            'name' => 'Whey Isolate',
            'category' => 'supplement',
            'price_cents' => 5900,
            'stock' => 1,
            'is_active' => true,
        ]);

        $this->actingAs($member)
            ->post('/orders', [
                'items' => [
                    ['product_id' => $p1->id, 'quantity' => 2],
                    ['product_id' => $p2->id, 'quantity' => 3],
                ],
            ])
            ->assertSessionHasErrors('cart');

        $this->assertSame(0, Order::where('user_id', $member->id)->count());
        $this->assertSame(5, $p1->fresh()->stock);
        $this->assertSame(1, $p2->fresh()->stock);
    }

    public function test_personnel_can_update_order_status_and_manage_inventory(): void
    {
        $staff = User::factory()->personnel()->create();
        $member = User::factory()->create();
        $product = Product::create([
            'name' => 'Pre-Workout',
            'category' => 'supplement',
            'price_cents' => 4200,
            'stock' => 10,
            'variant' => 'Blood Orange',
            'is_active' => true,
        ]);

        $order = Order::create([
            'user_id' => $member->id,
            'total_cents' => 4200,
            'status' => 'pending',
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 1,
            'unit_price_cents' => 4200,
        ]);

        $this->actingAs($staff)
            ->get('/personnel/orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Personnel/Orders')
                ->has('orders', 1)
                ->where('orders.0.status', 'pending')
            );

        $orderPath = "/personnel/orders/{$order->id}";
        $this->actingAs($staff)
            ->patch($orderPath, ['status' => 'paid'])
            ->assertRedirect();
        $this->assertSame('paid', $order->fresh()->status);

        $this->actingAs($staff)
            ->patch($orderPath, ['status' => 'picked_up'])
            ->assertRedirect();
        $this->assertSame('picked_up', $order->fresh()->status);

        $this->actingAs($staff)
            ->get('/personnel/inventory')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Personnel/Inventory')
                ->has('products', 1)
            );

        $this->actingAs($staff)
            ->patch("/personnel/inventory/{$product->id}", [
                'stock' => '42',
                'is_active' => 'false',
            ])
            ->assertRedirect();

        $updated = $product->fresh();
        $this->assertSame(42, $updated->stock);
        $this->assertFalse($updated->is_active);
    }

    public function test_members_are_forbidden_from_personnel_order_and_inventory_endpoints(): void
    {
        $member = User::factory()->create();
        $product = Product::create([
            'name' => 'Lifting Straps',
            'category' => 'merch',
            'price_cents' => 1800,
            'stock' => 8,
            'is_active' => true,
        ]);
        $order = Order::create([
            'user_id' => $member->id,
            'total_cents' => 1800,
            'status' => 'pending',
        ]);

        $this->actingAs($member)->get('/personnel/orders')->assertForbidden();
        $this->actingAs($member)
            ->patch("/personnel/orders/{$order->id}", ['status' => 'paid'])
            ->assertForbidden();

        $this->actingAs($member)->get('/personnel/inventory')->assertForbidden();
        $this->actingAs($member)
            ->patch("/personnel/inventory/{$product->id}", ['stock' => '99', 'is_active' => 'true'])
            ->assertForbidden();

        $this->assertSame('pending', $order->fresh()->status);
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_guests_are_redirected_from_member_and_personnel_store_routes(): void
    {
        $this->get('/cart')->assertRedirect('/login');
        $this->post('/cart/items')->assertRedirect('/login');
        $this->get('/orders')->assertRedirect('/login');
        $this->post('/orders')->assertRedirect('/login');
        $this->get('/personnel/orders')->assertRedirect('/login');
        $this->get('/personnel/inventory')->assertRedirect('/login');
    }

    public function test_responses_emit_server_timing_header_and_catalog_cache_invalidates_on_inventory_update(): void
    {
        $staff = User::factory()->personnel()->create();
        $product = Product::create([
            'name' => 'Gym Bro Oversized Pump Tee',
            'category' => 'merch',
            'price_cents' => 3200,
            'stock' => 12,
            'is_active' => true,
        ]);

        $first = $this->get('/store');
        $first->assertOk();
        $firstTiming = (string) $first->headers->get('Server-Timing');
        $this->assertMatchesRegularExpression(
            '/^app;dur=\d+\.\d{2}, db;dur=\d+\.\d{2}, queries;desc="\d+", boot;desc="cold"$/',
            $firstTiming,
        );

        $cached = $this->get('/store');
        $cached->assertOk();
        $cachedTiming = (string) $cached->headers->get('Server-Timing');
        $this->assertStringContainsString('queries;desc="0"', $cachedTiming);
        $this->assertStringContainsString('boot;desc="warm"', $cachedTiming);

        $this->actingAs($staff)
            ->patch("/personnel/inventory/{$product->id}", [
                'stock' => '7',
                'is_active' => 'true',
            ])
            ->assertRedirect();

        $this->get('/store')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Store/Index')
                ->where('products.0.stock', 7)
            );
    }
}
