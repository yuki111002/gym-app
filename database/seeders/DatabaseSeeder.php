<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $monthly = ServicePackage::firstOrCreate(
            ['name' => 'Monthly Gym Membership'],
            [
                'package_type' => 'membership',
                'description' => 'Full access to gym floor, free weights, cardio zone, and locker rooms for 30 days.',
                'duration_days' => 30,
                'price_cents' => 150000,
                'is_active' => true,
            ],
        );
        if ($monthly->price_cents === 4900) {
            $monthly->update(['price_cents' => 150000]);
        }

        $quarterly = ServicePackage::firstOrCreate(
            ['name' => '3-Month Membership'],
            [
                'package_type' => 'membership',
                'description' => '90 days of unlimited gym access with discounted quarterly pricing.',
                'duration_days' => 90,
                'price_cents' => 390000,
                'is_active' => true,
            ],
        );
        if ($quarterly->price_cents === 12900) {
            $quarterly->update(['price_cents' => 390000]);
        }

        $coaching = ServicePackage::firstOrCreate(
            ['name' => '1-on-1 Coaching Package'],
            [
                'package_type' => 'coaching',
                'description' => 'Personalized training plan and weekly 1-on-1 coaching sessions for 30 days.',
                'duration_days' => 30,
                'price_cents' => 450000,
                'is_active' => true,
            ],
        );
        if ($coaching->price_cents === 14900) {
            $coaching->update(['price_cents' => 450000]);
        }

        User::firstOrCreate(
            ['email' => 'staff@gymbro.test'],
            [
                'name' => 'Front Desk Staff',
                'role' => 'personnel',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        $alex = User::firstOrCreate(
            ['email' => 'alex@gymbro.test'],
            [
                'name' => 'Alex Rivera',
                'role' => 'member',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        $jordan = User::firstOrCreate(
            ['email' => 'jordan@gymbro.test'],
            [
                'name' => 'Jordan Lee',
                'role' => 'member',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        $samira = User::firstOrCreate(
            ['email' => 'samira@gymbro.test'],
            [
                'name' => 'Samira Patel',
                'role' => 'member',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        $now = now();

        if (! Subscription::where('user_id', $alex->id)->exists()) {
            Subscription::create([
                'user_id' => $alex->id,
                'service_package_id' => $monthly->id,
                'status' => 'active',
                'starts_at' => $now->copy()->subDays(5),
                'ends_at' => $now->copy()->addDays(25),
            ]);
        }

        if (! Subscription::where('user_id', $jordan->id)->exists()) {
            Subscription::create([
                'user_id' => $jordan->id,
                'service_package_id' => $coaching->id,
                'status' => 'pending',
            ]);
        }

        if (! Subscription::where('user_id', $samira->id)->exists()) {
            Subscription::create([
                'user_id' => $samira->id,
                'service_package_id' => $quarterly->id,
                'status' => 'expired',
                'starts_at' => $now->copy()->subDays(100),
                'ends_at' => $now->copy()->subDays(10),
            ]);
        }

        $seedProducts = [
            [
                'name' => 'Gym Bro Oversized Pump Tee',
                'category' => 'merch',
                'description' => 'Heavyweight 240gsm cotton pump cover with dropped shoulders.',
                'price_cents' => 85000,
                'legacy_price_cents' => 3200,
                'stock' => 25,
                'variant' => 'Black / L',
                'image_url' => Product::DEFAULT_IMAGES['Gym Bro Oversized Pump Tee'],
            ],
            [
                'name' => 'High-Waist Performance Leggings',
                'category' => 'merch',
                'description' => 'Squat-proof four-way stretch compression leggings.',
                'price_cents' => 125000,
                'legacy_price_cents' => 5400,
                'stock' => 18,
                'variant' => 'Charcoal / M',
                'image_url' => Product::DEFAULT_IMAGES['High-Waist Performance Leggings'],
            ],
            [
                'name' => 'Heavy-Duty Lifting Straps',
                'category' => 'merch',
                'description' => 'Padded cotton figure-8 wrist straps for heavy pulls.',
                'price_cents' => 45000,
                'legacy_price_cents' => 1800,
                'stock' => 40,
                'variant' => 'One Size',
                'image_url' => Product::DEFAULT_IMAGES['Heavy-Duty Lifting Straps'],
            ],
            [
                'name' => 'Creatine Monohydrate 300g',
                'category' => 'supplement',
                'description' => 'Pure micronized creatine monohydrate for strength and power.',
                'price_cents' => 95000,
                'legacy_price_cents' => 2900,
                'stock' => 30,
                'variant' => 'Unflavored / 60 Servings',
                'image_url' => Product::DEFAULT_IMAGES['Creatine Monohydrate 300g'],
            ],
            [
                'name' => 'Whey Protein Isolate',
                'category' => 'supplement',
                'description' => '27g fast-digesting isolate protein per scoop with minimal carbs.',
                'price_cents' => 245000,
                'legacy_price_cents' => 5900,
                'stock' => 15,
                'variant' => 'Double Chocolate / 2lb',
                'image_url' => Product::DEFAULT_IMAGES['Whey Protein Isolate'],
            ],
            [
                'name' => 'High-Stim Pre-Workout',
                'category' => 'supplement',
                'description' => 'Clean energy, focus, and pump formula for intense training.',
                'price_cents' => 135000,
                'legacy_price_cents' => 4200,
                'stock' => 20,
                'variant' => 'Blood Orange / 30 Servings',
                'image_url' => Product::DEFAULT_IMAGES['High-Stim Pre-Workout'],
            ],
        ];

        foreach ($seedProducts as $product) {
            $legacyPrice = $product['legacy_price_cents'];
            unset($product['legacy_price_cents']);

            $record = Product::firstOrCreate(
                ['name' => $product['name']],
                [...$product, 'is_active' => true],
            );

            $updates = [];
            if ($record->image_url === null || $record->image_url === '') {
                $updates['image_url'] = $product['image_url'];
            }
            if ($record->price_cents === $legacyPrice) {
                $updates['price_cents'] = $product['price_cents'];
            }
            if ($updates !== []) {
                $record->update($updates);
            }
        }

        Product::flushCatalogCache();
        ServicePackage::flushCatalogCache();
    }
}
