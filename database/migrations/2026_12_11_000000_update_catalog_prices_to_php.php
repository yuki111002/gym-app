<?php

use App\Models\Product;
use App\Models\ServicePackage;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $packagePrices = [
            'Monthly Gym Membership' => 150000,
            '3-Month Membership' => 390000,
            '1-on-1 Coaching Package' => 450000,
        ];

        foreach ($packagePrices as $name => $priceCents) {
            DB::table('service_packages')
                ->where('name', $name)
                ->update(['price_cents' => $priceCents]);
        }

        $productPrices = [
            'Gym Bro Oversized Pump Tee' => 85000,
            'Heavy-Duty Lifting Straps' => 45000,
            'High-Waist Performance Leggings' => 125000,
            'Creatine Monohydrate 300g' => 95000,
            'High-Stim Pre-Workout' => 135000,
            'Whey Protein Isolate' => 245000,
        ];

        foreach ($productPrices as $name => $priceCents) {
            DB::table('products')
                ->where('name', $name)
                ->update(['price_cents' => $priceCents]);

            if (isset(Product::DEFAULT_IMAGES[$name])) {
                DB::table('products')
                    ->where('name', $name)
                    ->where(function ($query): void {
                        $query->whereNull('image_url')->orWhere('image_url', '');
                    })
                    ->update(['image_url' => Product::DEFAULT_IMAGES[$name]]);
            }
        }

        Product::flushCatalogCache();
        ServicePackage::flushCatalogCache();
    }

    public function down(): void
    {
        // Idempotent data migration; pricing rollback intentionally left as a no-op.
    }
};
