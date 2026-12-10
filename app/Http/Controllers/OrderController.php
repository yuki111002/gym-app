<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutOrderRequest;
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
            ->select(['id', 'user_id', 'total_cents', 'status', 'created_at'])
            ->with([
                'items' => fn ($query) => $query
                    ->select(['id', 'order_id', 'product_id', 'quantity', 'unit_price_cents'])
                    ->orderBy('id')
                    ->with('product:id,name,variant'),
            ])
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

    public function store(CheckoutOrderRequest $request, CartService $cart): RedirectResponse
    {
        $validated = $request->validated();
        $usingExplicitItems = ! empty($validated['items']);
        $cartEntries = $cart->read($request->session());
        $orderedProductIds = [];

        if ($usingExplicitItems) {
            $rawEntries = $validated['items'];
        } else {
            $selectedIds = array_values(array_unique(array_map('intval', $validated['selected_product_ids'] ?? [])));
            if ($selectedIds === []) {
                throw ValidationException::withMessages([
                    'selected_product_ids' => 'Please select at least one item to order.',
                ]);
            }

            $cartByProductId = [];
            foreach ($cartEntries as $entry) {
                $pid = (int) $entry['product_id'];
                $cartByProductId[$pid] = ($cartByProductId[$pid] ?? 0) + (int) $entry['quantity'];
            }

            $rawEntries = [];
            foreach ($selectedIds as $selectedId) {
                if (! isset($cartByProductId[$selectedId])) {
                    throw ValidationException::withMessages([
                        'selected_product_ids' => 'One or more selected items are no longer in your cart.',
                    ]);
                }
                $rawEntries[] = [
                    'product_id' => $selectedId,
                    'quantity' => $cartByProductId[$selectedId],
                ];
            }

            $orderedProductIds = $selectedIds;
        }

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

            $lockedProducts = Product::query()
                ->whereIn('id', array_keys($quantities))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($quantities as $productId => $quantity) {
                /** @var Product|null $product */
                $product = $lockedProducts->get($productId);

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

            $now = now();
            OrderItem::insert(array_map(
                fn (array $line): array => [
                    'order_id' => $order->id,
                    ...$line,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                $preparedLines,
            ));
        });

        if ($usingExplicitItems) {
            $cart->clear($request->session());
        } else {
            $remaining = array_values(array_filter(
                $cartEntries,
                static fn (array $entry): bool => ! in_array((int) $entry['product_id'], $orderedProductIds, true),
            ));
            $cart->write($request->session(), $remaining);
        }

        return redirect('/orders')->with('status', 'Order placed! Pay at the front desk to complete pickup.');
    }
}
