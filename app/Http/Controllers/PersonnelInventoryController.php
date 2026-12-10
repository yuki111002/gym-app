<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PersonnelInventoryController extends Controller
{
    public function index(Request $request): Response
    {
        $allProducts = Product::query()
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

        return Inertia::render('Personnel/Inventory', [
            'products' => $products,
            'counts' => $counts,
            'filters' => ['category' => $category],
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $product->update([
            'stock' => (int) $validated['stock'],
            'is_active' => $request->boolean('is_active'),
        ]);

        return back()->with('status', "Updated inventory for {$product->name}.");
    }
}
