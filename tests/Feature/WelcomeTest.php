<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ServicePackage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WelcomeTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_welcome_page_renders_active_featured_products_and_packages_for_guests(): void
    {
        Product::create([
            'name' => 'Gym Bro Oversized Pump Tee',
            'category' => 'merch',
            'description' => 'Heavyweight cotton tee',
            'price_cents' => 3200,
            'stock' => 20,
            'variant' => 'Black / L',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Creatine Monohydrate 300g',
            'category' => 'supplement',
            'description' => 'Pure micronized creatine',
            'price_cents' => 2900,
            'stock' => 15,
            'variant' => 'Unflavored',
            'is_active' => true,
        ]);

        Product::create([
            'name' => 'Archived Singlet',
            'category' => 'merch',
            'price_cents' => 1900,
            'stock' => 5,
            'is_active' => false,
        ]);

        ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'description' => '30 days full floor access',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        ServicePackage::create([
            'name' => '1-on-1 Coaching Package',
            'package_type' => 'coaching',
            'description' => 'Weekly personal training',
            'duration_days' => 30,
            'price_cents' => 14900,
            'is_active' => true,
        ]);

        ServicePackage::create([
            'name' => 'Discontinued Promo Plan',
            'package_type' => 'membership',
            'description' => 'Inactive package',
            'duration_days' => 14,
            'price_cents' => 1500,
            'is_active' => false,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('auth.user', null)
                ->has('products', 2)
                ->where('products.0.name', 'Gym Bro Oversized Pump Tee')
                ->where('products.1.name', 'Creatine Monohydrate 300g')
                ->has('packages', 2)
                ->where('packages.0.name', '1-on-1 Coaching Package')
                ->where('packages.1.name', 'Monthly Gym Membership')
            );
    }

    public function test_the_welcome_page_caps_featured_products_and_shares_authenticated_user(): void
    {
        $member = User::factory()->create();

        for ($idx = 1; $idx <= 8; $idx++) {
            Product::create([
                'name' => sprintf('Featured Product %02d', $idx),
                'category' => 'merch',
                'price_cents' => 2000 + $idx * 100,
                'stock' => 10,
                'is_active' => true,
            ]);
        }

        $this->actingAs($member)
            ->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('auth.user.id', $member->id)
                ->where('auth.user.role', 'member')
                ->has('products', 6)
            );

        $personnel = User::factory()->personnel()->create();

        $this->actingAs($personnel)
            ->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('auth.user.id', $personnel->id)
                ->where('auth.user.role', 'personnel')
            );
    }
}
