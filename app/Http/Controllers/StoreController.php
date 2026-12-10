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
        $allProducts = collect(Product::activeCatalog());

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
            ? $allProducts->values()->all()
            : $allProducts->where('category', $category)->values()->all();

        return Inertia::render('Store/Index', [
            'products' => $products,
            'counts' => $counts,
            'filters' => ['category' => $category],
        ]);
    }
}
