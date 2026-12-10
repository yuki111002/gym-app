<?php

namespace Tests\Feature;

use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SubscriptionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_populates_packages_personnel_and_members_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $packagesAfterFirst = ServicePackage::count();
        $usersAfterFirst = User::count();

        $this->seed(DatabaseSeeder::class);
        $packagesAfterSecond = ServicePackage::count();
        $usersAfterSecond = User::count();

        $this->assertGreaterThanOrEqual(3, $packagesAfterFirst);
        $this->assertSame($packagesAfterFirst, $packagesAfterSecond);
        $this->assertSame($usersAfterFirst, $usersAfterSecond);

        $this->assertGreaterThanOrEqual(1, User::where('role', 'personnel')->count());
        $this->assertGreaterThanOrEqual(2, User::where('role', 'member')->count());
    }

    public function test_seeded_packages_use_php_peso_prices_and_formatted_payloads_without_dollar_signs(): void
    {
        $this->seed(DatabaseSeeder::class);

        $expected = [
            'Monthly Gym Membership' => [150000, '₱1,500.00'],
            '3-Month Membership' => [390000, '₱3,900.00'],
            '1-on-1 Coaching Package' => [450000, '₱4,500.00'],
        ];

        foreach ($expected as $name => [$cents, $formatted]) {
            $pkg = ServicePackage::where('name', $name)->first();
            $this->assertNotNull($pkg, "Missing seeded package: {$name}");
            $this->assertSame($cents, $pkg->price_cents, "Unexpected peso price_cents for {$name}");
            $this->assertSame($formatted, ServicePackage::formatPhp($pkg->price_cents));
        }

        $member = User::factory()->create();
        $response = $this->actingAs($member)->get('/packages');

        $response->assertOk();
        $payload = (string) json_encode($response->viewData('page')['props'], JSON_UNESCAPED_UNICODE);
        $this->assertStringContainsString('₱1,500.00', $payload);
        $this->assertStringContainsString('₱3,900.00', $payload);
        $this->assertStringContainsString('₱4,500.00', $payload);
        $this->assertStringNotContainsString('$', $payload);
    }

    public function test_member_can_view_only_active_service_packages(): void
    {
        $member = User::factory()->create();

        ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'description' => '30-day floor access',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        ServicePackage::create([
            'name' => '1-on-1 Coaching',
            'package_type' => 'coaching',
            'description' => 'Personal trainer sessions',
            'duration_days' => 30,
            'price_cents' => 14900,
            'is_active' => true,
        ]);

        ServicePackage::create([
            'name' => 'Archived Promo',
            'package_type' => 'membership',
            'description' => 'No longer offered',
            'duration_days' => 14,
            'price_cents' => 1900,
            'is_active' => false,
        ]);

        $this->actingAs($member)
            ->get('/packages')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Packages/Index')
                ->has('packages', 2)
            );
    }

    public function test_member_can_avail_a_package_and_see_full_pending_details_on_dashboard_and_packages(): void
    {
        $member = User::factory()->create();
        $package = ServicePackage::create([
            'name' => '3-Month Membership',
            'package_type' => 'membership',
            'description' => '90 days unlimited access',
            'duration_days' => 90,
            'price_cents' => 390000,
            'is_active' => true,
        ]);

        $this->actingAs($member)
            ->post('/subscriptions', ['service_package_id' => $package->id])
            ->assertRedirect('/dashboard')
            ->assertSessionHas('status', 'Subscription request submitted and is pending personnel approval.');

        $subscription = Subscription::where('user_id', $member->id)->first();
        $this->assertNotNull($subscription);
        $this->assertSame($package->id, $subscription->service_package_id);
        $this->assertSame('pending', $subscription->status);
        $this->assertNull($subscription->starts_at);
        $this->assertNull($subscription->ends_at);

        $firstVisit = true;
        foreach (['/dashboard' => 'Dashboard/Member', '/packages' => 'Packages/Index'] as $uri => $component) {
            $this->actingAs($member)
                ->get($uri)
                ->assertOk()
                ->assertInertia(function (Assert $page) use ($component, $subscription, &$firstVisit): void {
                    $page
                        ->component($component)
                        ->where('subscription.id', $subscription->id)
                        ->where('subscription.status', 'pending')
                        ->where('subscription.can_cancel', true)
                        ->where('subscription.starts_at', null)
                        ->where('subscription.expires_at', null)
                        ->where('subscription.requested_at', fn ($val) => is_string($val) && $val !== '')
                        ->where('subscription.package.name', '3-Month Membership')
                        ->where('subscription.package.type', 'membership')
                        ->where('subscription.package.price', '₱3,900.00')
                        ->where('subscription.package.duration_days', 90)
                        ->where('subscription.package.description', '90 days unlimited access')
                        ->has('subscription.package.perks', 5)
                        ->where('subscription.package.perks.0', fn (string $perk) => $perk !== '' && ! str_contains($perk, '$'));

                    if ($firstVisit) {
                        $page
                            ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                            ->where('flash.success', 'Subscription request submitted and is pending personnel approval.');
                        $firstVisit = false;
                    }
                });
        }
    }

    public function test_member_can_cancel_own_pending_subscription_and_request_a_new_plan_immediately(): void
    {
        $member = User::factory()->create();
        $monthly = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'description' => '30 days floor access',
            'duration_days' => 30,
            'price_cents' => 150000,
            'is_active' => true,
        ]);
        $coaching = ServicePackage::create([
            'name' => '1-on-1 Coaching Package',
            'package_type' => 'coaching',
            'description' => 'Personal training sessions',
            'duration_days' => 30,
            'price_cents' => 450000,
            'is_active' => true,
        ]);

        $pending = Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $monthly->id,
            'status' => 'pending',
        ]);

        $this->actingAs($member)
            ->from('/packages')
            ->delete("/subscriptions/{$pending->id}")
            ->assertRedirect('/packages')
            ->assertSessionHas('status', 'Pending subscription request cancelled.');

        $this->assertSame('cancelled', $pending->fresh()->status);

        $this->actingAs($member)
            ->get('/packages')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Packages/Index')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Pending subscription request cancelled.')
            );

        $this->actingAs($member)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('subscription', null)
            );

        $this->actingAs($member)
            ->post('/subscriptions', ['service_package_id' => $coaching->id])
            ->assertRedirect('/dashboard');

        $this->actingAs($member)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('subscription.status', 'pending')
                ->where('subscription.package.name', '1-on-1 Coaching Package')
                ->where('subscription.can_cancel', true)
            );
    }

    public function test_member_cannot_cancel_active_subscription_or_another_members_subscription(): void
    {
        $member = User::factory()->create();
        $otherMember = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 150000,
            'is_active' => true,
        ]);

        $activeSub = Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => now(),
            'ends_at' => now()->addDays(30),
        ]);

        $otherPendingSub = Subscription::create([
            'user_id' => $otherMember->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        $this->actingAs($member)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('subscription.status', 'active')
                ->where('subscription.can_cancel', false)
            );

        $this->actingAs($member)
            ->delete("/subscriptions/{$activeSub->id}")
            ->assertForbidden();

        $this->actingAs($member)
            ->delete("/subscriptions/{$otherPendingSub->id}")
            ->assertForbidden();

        $this->assertSame('active', $activeSub->fresh()->status);
        $this->assertSame('pending', $otherPendingSub->fresh()->status);
    }

    public function test_member_cannot_avail_an_inactive_package(): void
    {
        $member = User::factory()->create();
        $inactive = ServicePackage::create([
            'name' => 'Discontinued Pass',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 3000,
            'is_active' => false,
        ]);

        $this->actingAs($member)
            ->post('/subscriptions', ['service_package_id' => $inactive->id])
            ->assertSessionHasErrors('service_package_id');

        $this->assertSame(0, Subscription::where('user_id', $member->id)->count());
    }

    public function test_personnel_can_view_search_and_filter_client_monitor(): void
    {
        $staff = User::factory()->personnel()->create();
        $alice = User::factory()->create(['name' => 'Alice Active', 'email' => 'alice@gymbro.test']);
        $bob = User::factory()->create(['name' => 'Bob Pending', 'email' => 'bob@gymbro.test']);
        User::factory()->create(['name' => 'Cara None', 'email' => 'cara@gymbro.test']);

        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        $now = now();
        Subscription::create([
            'user_id' => $alice->id,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => $now,
            'ends_at' => $now->copy()->addDays(30),
        ]);

        Subscription::create([
            'user_id' => $bob->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        $this->actingAs($staff)
            ->get('/personnel/clients')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Personnel')
                ->has('clients', 3)
            );

        $this->actingAs($staff)
            ->get('/personnel/clients?status=pending')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Personnel')
                ->has('clients', 1)
                ->where('clients.0.email', 'bob@gymbro.test')
                ->where('clients.0.status', 'pending')
            );

        $this->actingAs($staff)
            ->get('/personnel/clients?search=alice')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Personnel')
                ->has('clients', 1)
                ->where('clients.0.name', 'Alice Active')
                ->where('clients.0.status', 'active')
            );

        $this->actingAs($staff)
            ->get('/personnel/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Personnel')
                ->has('clients', 3)
            );
    }

    public function test_personnel_can_activate_pending_subscription_and_mark_expired(): void
    {
        $this->freezeSecond();
        $staff = User::factory()->personnel()->create();
        $member = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        $subscription = Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        $path = "/personnel/subscriptions/{$subscription->id}";
        $this->actingAs($staff)
            ->patch($path, ['status' => 'active'])
            ->assertRedirect();

        $activated = $subscription->fresh();
        $this->assertSame('active', $activated->status);
        $this->assertNotNull($activated->starts_at);
        $this->assertNotNull($activated->ends_at);
        $this->assertEquals(30, $activated->starts_at->diffInDays($activated->ends_at));

        $this->actingAs($staff)
            ->patch($path, ['status' => 'expired'])
            ->assertRedirect();

        $this->assertSame('expired', $subscription->fresh()->status);
    }

    public function test_members_are_forbidden_from_personnel_client_monitor_and_subscription_updates(): void
    {
        $member = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);
        $subscription = Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        $this->actingAs($member)->get('/personnel/clients')->assertForbidden();
        $this->actingAs($member)
            ->patch("/personnel/subscriptions/{$subscription->id}", ['status' => 'active'])
            ->assertForbidden();

        $this->assertSame('pending', $subscription->fresh()->status);
    }

    public function test_guests_are_redirected_from_subscription_and_personnel_routes(): void
    {
        $this->get('/packages')->assertRedirect('/login');
        $this->post('/subscriptions')->assertRedirect('/login');
        $this->get('/personnel/clients')->assertRedirect('/login');
        $this->patch('/personnel/subscriptions/1')->assertRedirect('/login');
    }
}
