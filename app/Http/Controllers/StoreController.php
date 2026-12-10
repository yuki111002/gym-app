<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StoreController extends Controller
{
    public function index(Request $request, CartService $cart): Response
    {
        $allProducts = Product::query()
            ->where('is_active', true)
            ->orderBy('category')
            ->orderBy('name')
            ->orderBy('id')
            ->get();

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
            'cart_count' => $cart->count($request->session()),
        ]);
    }
}
