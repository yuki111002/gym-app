<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ServicePackage;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    private const FEATURED_LIMIT = 6;

    public function show(): Response
    {
        $products = Product::query()
            ->where('is_active', true)
            ->orderBy('category')
            ->orderBy('name')
            ->orderBy('id')
            ->limit(self::FEATURED_LIMIT)
            ->get();

        $packages = ServicePackage::query()
            ->where('is_active', true)
            ->orderBy('package_type')
            ->orderBy('price_cents')
            ->orderBy('id')
            ->limit(self::FEATURED_LIMIT)
            ->get();

        return Inertia::render('Welcome', [
            'products' => $products,
            'packages' => $packages,
        ]);
    }
}
