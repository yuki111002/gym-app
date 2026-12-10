<?php

namespace App\Http\Controllers;

use App\Models\AttendanceLog;
use App\Models\Order;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->isPersonnel()) {
            return redirect('/personnel/dashboard');
        }

        $hasActiveMembership = Subscription::hasActiveForUser($user->id);
        $attendanceSummary = null;

        if ($hasActiveMembership) {
            $nowUtc = now('UTC');
            $todayIso = $nowUtc->format('Y-m-d');
            $windowStart = $nowUtc->copy()->subDays(29)->startOfDay();

            $validLogs = AttendanceLog::query()
                ->select(['checked_in_at'])
                ->where('user_id', $user->id)
                ->where('status', 'valid')
                ->orderByDesc('checked_in_at')
                ->orderByDesc('id')
                ->get();

            $monthCount = 0;
            $checkedInToday = false;
            $recentDates = [];

            foreach ($validLogs as $log) {
                if (! $log->checked_in_at) {
                    continue;
                }
                $utc = $log->checked_in_at->copy()->utc();
                $dateStr = $utc->format('Y-m-d');
                if ($dateStr === $todayIso) {
                    $checkedInToday = true;
                }
                if ($utc->greaterThanOrEqualTo($windowStart)) {
                    $monthCount++;
                    $recentDates[$dateStr] = true;
                }
            }

            $recentDateList = array_keys($recentDates);
            sort($recentDateList);

            $attendanceSummary = [
                'month_count' => $monthCount,
                'total_count' => $validLogs->count(),
                'checked_in_today' => $checkedInToday,
                'last_checked_in_at' => $validLogs->first()?->checked_in_at?->toISOString(),
                'recent_dates' => $recentDateList,
            ];
        }

        $recentOrders = Order::query()
            ->select(['id', 'total_cents', 'status', 'created_at'])
            ->withSum('items as item_count', 'quantity')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get()
            ->map(static fn (Order $order): array => [
                'id' => $order->id,
                'total_cents' => $order->total_cents,
                'status' => $order->status,
                'item_count' => (int) ($order->item_count ?? 0),
                'created_at' => $order->created_at?->toISOString(),
            ])
            ->all();

        return Inertia::render('Dashboard/Member', [
            'subscription' => Subscription::latestSummaryForUser($user->id),
            'has_active_membership' => $hasActiveMembership,
            'attendance_summary' => $attendanceSummary,
            'recent_orders' => $recentOrders,
        ]);
    }
}
