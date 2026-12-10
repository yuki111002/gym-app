<?php

namespace Tests\Feature;

use App\Models\AttendanceLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_product_model_defines_expected_table_and_columns(): void
    {
        $table = (new Product)->getTable();
        $this->assertSame('products', $table);

        foreach (['id', 'name', 'category', 'description', 'price_cents', 'stock', 'variant', 'image_url', 'is_active', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($table, $column), "Missing column products.{$column}");
        }
    }

    public function test_service_package_model_defines_expected_table_and_columns(): void
    {
        $table = (new ServicePackage)->getTable();
        $this->assertSame('service_packages', $table);

        foreach (['id', 'name', 'package_type', 'description', 'duration_days', 'price_cents', 'is_active', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($table, $column), "Missing column service_packages.{$column}");
        }
    }

    public function test_subscription_model_defines_expected_table_and_columns(): void
    {
        $table = (new Subscription)->getTable();
        $this->assertSame('subscriptions', $table);

        foreach (['id', 'user_id', 'service_package_id', 'status', 'starts_at', 'ends_at', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($table, $column), "Missing column subscriptions.{$column}");
        }
    }

    public function test_order_and_order_item_models_define_expected_tables_and_columns(): void
    {
        $ordersTable = (new Order)->getTable();
        $this->assertSame('orders', $ordersTable);
        foreach (['id', 'user_id', 'total_cents', 'status', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($ordersTable, $column), "Missing column orders.{$column}");
        }

        $itemsTable = (new OrderItem)->getTable();
        $this->assertSame('order_items', $itemsTable);
        foreach (['id', 'order_id', 'product_id', 'quantity', 'unit_price_cents', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($itemsTable, $column), "Missing column order_items.{$column}");
        }
    }

    public function test_attendance_log_model_defines_expected_table_and_columns(): void
    {
        $table = (new AttendanceLog)->getTable();
        $this->assertSame('attendance_logs', $table);

        foreach (['id', 'user_id', 'status', 'checked_in_at', 'created_at', 'updated_at'] as $column) {
            $this->assertTrue(Schema::hasColumn($table, $column), "Missing column attendance_logs.{$column}");
        }
    }

    public function test_user_and_user_factory_remain_exported(): void
    {
        $this->assertInstanceOf(UserFactory::class, User::factory());
    }

    public function test_migrated_tables_persist_and_hydrate_all_domain_models(): void
    {
        $userId = DB::table('users')->insertGetId([
            'name' => 'Test Member',
            'email' => 'member@gymbro.test',
            'password' => 'hashed-password',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $product = Product::create([
            'name' => 'Whey Protein',
            'category' => 'supplement',
            'description' => '2lb vanilla tub',
            'price_cents' => 4500,
            'stock' => 12,
            'variant' => 'Vanilla',
            'is_active' => true,
        ]);

        $fetchedProduct = Product::findOrFail($product->id);
        $this->assertSame('Whey Protein', $fetchedProduct->name);
        $this->assertSame('supplement', $fetchedProduct->category);
        $this->assertSame('2lb vanilla tub', $fetchedProduct->description);
        $this->assertSame(4500, $fetchedProduct->price_cents);
        $this->assertSame(12, $fetchedProduct->stock);
        $this->assertSame('Vanilla', $fetchedProduct->variant);
        $this->assertNull($fetchedProduct->image_url);
        $this->assertTrue($fetchedProduct->is_active);

        $package = ServicePackage::create([
            'name' => 'Monthly Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 5000,
            'is_active' => true,
        ]);

        $fetchedPackage = ServicePackage::findOrFail($package->id);
        $this->assertSame('Monthly Membership', $fetchedPackage->name);
        $this->assertSame('membership', $fetchedPackage->package_type);
        $this->assertNull($fetchedPackage->description);
        $this->assertSame(30, $fetchedPackage->duration_days);
        $this->assertSame(5000, $fetchedPackage->price_cents);
        $this->assertTrue($fetchedPackage->is_active);

        $subscription = Subscription::create([
            'user_id' => $userId,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => now(),
        ]);

        $fetchedSubscription = Subscription::findOrFail($subscription->id);
        $this->assertSame($userId, $fetchedSubscription->user_id);
        $this->assertSame($package->id, $fetchedSubscription->service_package_id);
        $this->assertSame('active', $fetchedSubscription->status);
        $this->assertNotNull($fetchedSubscription->starts_at);
        $this->assertNull($fetchedSubscription->ends_at);

        $order = Order::create([
            'user_id' => $userId,
            'total_cents' => 9000,
            'status' => 'pending',
        ]);

        $fetchedOrder = Order::findOrFail($order->id);
        $this->assertSame($userId, $fetchedOrder->user_id);
        $this->assertSame(9000, $fetchedOrder->total_cents);
        $this->assertSame('pending', $fetchedOrder->status);

        $item = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
            'unit_price_cents' => 4500,
        ]);

        $fetchedItem = OrderItem::findOrFail($item->id);
        $this->assertSame($order->id, $fetchedItem->order_id);
        $this->assertSame($product->id, $fetchedItem->product_id);
        $this->assertSame(2, $fetchedItem->quantity);
        $this->assertSame(4500, $fetchedItem->unit_price_cents);

        $log = AttendanceLog::create([
            'user_id' => $userId,
            'status' => 'valid',
            'checked_in_at' => now(),
        ]);

        $fetchedLog = AttendanceLog::findOrFail($log->id);
        $this->assertSame($userId, $fetchedLog->user_id);
        $this->assertSame('valid', $fetchedLog->status);
    }

    public function test_foreign_key_constraints_reject_invalid_references(): void
    {
        $missingId = 999_999_999;

        $assertForeignKeyError = function (callable $callback, string $context): void {
            try {
                DB::transaction($callback);
                $this->fail("{$context} must enforce foreign key constraint");
            } catch (QueryException $e) {
                $this->assertStringContainsStringIgnoringCase('foreign key', $e->getMessage());
            }
        };

        $assertForeignKeyError(fn () => Order::create([
            'user_id' => $missingId,
            'total_cents' => 1000,
            'status' => 'pending',
        ]), 'orders.user_id');

        $assertForeignKeyError(fn () => Subscription::create([
            'user_id' => $missingId,
            'service_package_id' => $missingId,
            'status' => 'pending',
        ]), 'subscriptions');

        $assertForeignKeyError(fn () => OrderItem::create([
            'order_id' => $missingId,
            'product_id' => $missingId,
            'quantity' => 1,
            'unit_price_cents' => 1000,
        ]), 'order_items');

        $assertForeignKeyError(fn () => AttendanceLog::create([
            'user_id' => $missingId,
            'status' => 'denied_expired',
            'checked_in_at' => now(),
        ]), 'attendance_logs.user_id');
    }
}
