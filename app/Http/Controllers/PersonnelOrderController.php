<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PersonnelOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $allRows = Order::query()
            ->with([
                'user',
                'items' => fn ($query) => $query->orderBy('id')->with('product'),
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(200)
            ->get()
            ->map(fn (Order $order): array => [
                'id' => $order->id,
                'user_id' => $order->user_id,
                'member_name' => $order->user?->name ?? "Member #{$order->user_id}",
                'member_email' => $order->user?->email ?? '',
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
            ]);

        $counts = [
            'all' => $allRows->count(),
            'pending' => $allRows->where('status', 'pending')->count(),
            'paid' => $allRows->where('status', 'paid')->count(),
            'picked_up' => $allRows->where('status', 'picked_up')->count(),
            'cancelled' => $allRows->where('status', 'cancelled')->count(),
        ];

        $statusFilter = match ($request->query('status')) {
            'pending' => 'pending',
            'paid' => 'paid',
            'picked_up' => 'picked_up',
            'cancelled' => 'cancelled',
            default => 'all',
        };

        $orders = ($statusFilter === 'all'
            ? $allRows
            : $allRows->where('status', $statusFilter)->values())
            ->all();

        return Inertia::render('Personnel/Orders', [
            'orders' => $orders,
            'counts' => $counts,
            'filters' => ['status' => $statusFilter],
        ]);
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,paid,picked_up,cancelled'],
        ]);

        $order->update(['status' => $validated['status']]);

        return back()->with('status', "Order #{$order->id} updated to {$validated['status']}.");
    }
}
