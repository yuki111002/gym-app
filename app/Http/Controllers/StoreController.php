<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function index(Request $request): Response
    {
        $allProducts = Product::query()
            ->select(['id', 'name', 'category', 'description', 'price_cents', 'stock', 'variant', 'image_url', 'is_active'])
            ->where('is_active', true)
            ->orderBy('category')
            ->orderBy('name')
            ->orderBy('id')
            ->get()
            ->map(function (Product $product): array {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'category' => $product->category,
                    'description' => $product->description,
                    'price_cents' => $product->price_cents,
                    'stock' => $product->stock,
                    'variant' => $product->variant,
                    'image_url' => $product->resolvedImageUrl(),
                    'is_active' => $product->is_active,
                ];
            });

        $counts = [
            'all' => $allProducts->count(),
            'merch' => $allProducts->where('category', 'merch')->count(),
            'supplement' => $allProducts->where('category', 'supplement')->count(),
        ];

        $category = match ($request->query('category')) {
            'merch' => 'merch',
            'supplement' => 'supplement',
            default => 'all',
        };

        $products = $category === 'all'
            ? $allProducts->values()
            : $allProducts->where('category', $category)->values();

        return Inertia::render('Store/Index', [
            'products' => $products,
            'counts' => $counts,
            'filters' => ['category' => $category],
        ]);
    }
}
