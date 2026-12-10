<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    private const MAX_TOTAL_CENTS = 2_147_483_647;

    public function index(Request $request): Response
    {
        $orders = Order::query()
            ->with(['items' => fn ($query) => $query->orderBy('id')->with('product')])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Order $order): array => [
                'id' => $order->id,
                'total_cents' => $order->total_cents,
                'status' => $order->status,
                'created_at' => $order->created_at?->toISOString(),
                'items' => $order->items->map(fn (OrderItem $item): array => [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product?->name ?? "Product #{$item->product_id}",
                    'variant' => $item->product?->variant,
                    'quantity' => $item->quantity,
                    'unit_price_cents' => $item->unit_price_cents,
                    'line_total_cents' => $item->unit_price_cents * $item->quantity,
                ])->all(),
            ])
            ->all();

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    public function store(Request $request, CartService $cart): RedirectResponse
    {
        $validated = $request->validate([
            'items' => ['sometimes', 'array'],
            'items.*.product_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $rawEntries = ! empty($validated['items'])
            ? $validated['items']
            : $cart->read($request->session());

        if ($rawEntries === []) {
            throw ValidationException::withMessages(['cart' => 'Your cart is empty.']);
        }

        // Consolidate and sort by product_id for deterministic row-lock ordering.
        $quantities = [];
        foreach ($rawEntries as $entry) {
            $productId = (int) $entry['product_id'];
            $quantity = (int) $entry['quantity'];
            if ($quantity <= 0) {
                throw ValidationException::withMessages(['cart' => 'Item quantities must be at least 1.']);
            }
            $quantities[$productId] = ($quantities[$productId] ?? 0) + $quantity;
        }
        ksort($quantities);

        $userId = $request->user()->id;

        DB::transaction(function () use ($quantities, $userId): void {
            $preparedLines = [];
            $totalCents = 0;

            foreach ($quantities as $productId => $quantity) {
                /** @var Product|null $product */
                $product = Product::query()
                    ->whereKey($productId)
                    ->lockForUpdate()
                    ->first();

                if (! $product) {
                    throw ValidationException::withMessages([
                        'cart' => "Product #{$productId} could not be found.",
                    ]);
                }

                if (! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => "{$product->name} is no longer available.",
                    ]);
                }

                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Insufficient stock for {$product->name} (requested {$quantity}, {$product->stock} left).",
                    ]);
                }

                $product->update(['stock' => $product->stock - $quantity]);

                $lineTotal = $product->price_cents * $quantity;
                $nextTotal = $totalCents + $lineTotal;
                if ($lineTotal > self::MAX_TOTAL_CENTS || $nextTotal > self::MAX_TOTAL_CENTS) {
                    throw ValidationException::withMessages([
                        'cart' => 'Order total exceeds supported limit.',
                    ]);
                }
                $totalCents = $nextTotal;

                $preparedLines[] = [
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'unit_price_cents' => $product->price_cents,
                ];
            }

            $order = Order::create([
                'user_id' => $userId,
                'total_cents' => $totalCents,
                'status' => 'pending',
            ]);

            foreach ($preparedLines as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    ...$line,
                ]);
            }
        });

        $cart->clear($request->session());

        return redirect('/orders')->with('status', 'Order placed! Pay at the front desk to complete pickup.');
    }
}
