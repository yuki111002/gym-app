<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCartRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function show(Request $request, CartService $cart): Response
    {
        $entries = $cart->read($request->session());
        $ids = array_column($entries, 'product_id');

        $products = $ids === []
            ? collect()
            : Product::query()
                ->select(['id', 'name', 'category', 'variant', 'price_cents', 'stock'])
                ->whereIn('id', $ids)
                ->where('is_active', true)
                ->get()
                ->keyBy('id');

        $items = [];
        $totalCents = 0;

        foreach ($entries as $entry) {
            /** @var Product|null $product */
            $product = $products->get($entry['product_id']);
            if (! $product) {
                continue;
            }

            $quantity = (int) $entry['quantity'];
            $lineTotalCents = $product->price_cents * $quantity;
            $totalCents += $lineTotalCents;

            $items[] = [
                'product_id' => $product->id,
                'name' => $product->name,
                'category' => $product->category,
                'variant' => $product->variant,
                'unit_price_cents' => $product->price_cents,
                'quantity' => $quantity,
                'stock' => $product->stock,
                'line_total_cents' => $lineTotalCents,
            ];
        }

        return Inertia::render('Store/Cart', [
            'items' => $items,
            'total_cents' => $totalCents,
        ]);
    }

    public function store(AddToCartRequest $request, CartService $cart): RedirectResponse
    {
        $validated = $request->validated();

        $product = Product::query()
            ->select(['id', 'name', 'price_cents', 'stock', 'is_active'])
            ->findOrFail($validated['product_id']);

        if (! $product->is_active) {
            throw ValidationException::withMessages([
                'product_id' => 'This product is currently unavailable.',
            ]);
        }

        $entries = $cart->read($request->session());
        $currentQty = 0;
        $foundIndex = null;

        foreach ($entries as $index => $entry) {
            if ((int) $entry['product_id'] === $product->id) {
                $currentQty = (int) $entry['quantity'];
                $foundIndex = $index;
                break;
            }
        }

        $nextQty = $currentQty + (int) $validated['quantity'];
        if ($nextQty > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Only {$product->stock} left in stock for {$product->name}.",
            ]);
        }

        if ($foundIndex !== null) {
            $entries[$foundIndex]['quantity'] = $nextQty;
        } else {
            $entries[] = ['product_id' => $product->id, 'quantity' => $nextQty];
        }

        $cart->write($request->session(), $entries);

        return back()->with('status', "Added {$product->name} to your cart.");
    }

    public function update(UpdateCartItemRequest $request, Product $product, CartService $cart): RedirectResponse
    {
        $quantity = (int) $request->validated('quantity');
        $entries = $cart->read($request->session());

        if ($quantity === 0) {
            $entries = array_values(array_filter(
                $entries,
                fn (array $entry): bool => (int) $entry['product_id'] !== $product->id,
            ));
            $cart->write($request->session(), $entries);

            return back()->with('status', "Removed {$product->name} from your cart.");
        }

        if (! $product->is_active || $quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Only {$product->stock} left in stock for {$product->name}.",
            ]);
        }

        $updated = false;
        foreach ($entries as &$entry) {
            if ((int) $entry['product_id'] === $product->id) {
                $entry['quantity'] = $quantity;
                $updated = true;
                break;
            }
        }
        unset($entry);

        if (! $updated) {
            $entries[] = ['product_id' => $product->id, 'quantity' => $quantity];
        }

        $cart->write($request->session(), $entries);

        return back()->with('status', 'Cart updated.');
    }

    public function destroy(Request $request, Product $product, CartService $cart): RedirectResponse
    {
        $entries = array_values(array_filter(
            $cart->read($request->session()),
            fn (array $entry): bool => (int) $entry['product_id'] !== $product->id,
        ));

        $cart->write($request->session(), $entries);

        return back()->with('status', "Removed {$product->name} from your cart.");
    }
}
