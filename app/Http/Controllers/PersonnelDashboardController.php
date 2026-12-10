<?php

namespace App\Http\Controllers;

use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PersonnelDashboardController extends Controller
{
    public function show(Request $request): Response
    {
        $members = User::query()
            ->where('role', 'member')
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        $subscriptions = Subscription::query()
            ->where('status', '!=', 'cancelled')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $packages = ServicePackage::all()->keyBy('id');

        $latestByUser = [];
        foreach ($subscriptions as $subscription) {
            $latestByUser[$subscription->user_id] ??= $subscription;
        }

        $allRows = $members->map(function (User $member) use ($latestByUser, $packages): array {
            /** @var Subscription|null $subscription */
            $subscription = $latestByUser[$member->id] ?? null;

            if (! $subscription) {
                return [
                    'user_id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'subscription_id' => null,
                    'status' => 'none',
                    'package_name' => null,
                    'package_type' => null,
                    'duration_days' => null,
                    'starts_at' => null,
                    'ends_at' => null,
                ];
            }

            /** @var ServicePackage|null $package */
            $package = $packages->get($subscription->service_package_id);

            return [
                'user_id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'subscription_id' => $subscription->id,
                'status' => $subscription->status,
                'package_name' => $package?->name,
                'package_type' => $package?->package_type,
                'duration_days' => $package?->duration_days,
                'starts_at' => $subscription->starts_at?->toISOString(),
                'ends_at' => $subscription->ends_at?->toISOString(),
            ];
        });

        $counts = [
            'all' => $allRows->count(),
            'active' => $allRows->where('status', 'active')->count(),
            'pending' => $allRows->where('status', 'pending')->count(),
            'expired' => $allRows->where('status', 'expired')->count(),
        ];

        $searchText = trim((string) $request->query('search', ''));
        $searchLower = mb_strtolower($searchText);
        $statusFilter = match ($request->query('status')) {
            'active' => 'active',
            'pending' => 'pending',
            'expired' => 'expired',
            default => 'all',
        };

        $clients = $allRows->filter(function (array $row) use ($statusFilter, $searchLower): bool {
            $matchesStatus = $statusFilter === 'all' || $row['status'] === $statusFilter;
            $matchesSearch = $searchLower === ''
                || str_contains(mb_strtolower($row['name']), $searchLower)
                || str_contains(mb_strtolower($row['email']), $searchLower);

            return $matchesStatus && $matchesSearch;
        })->values()->all();

        return Inertia::render('Dashboard/Personnel', [
            'clients' => $clients,
            'counts' => $counts,
            'filters' => [
                'search' => $searchText,
                'status' => $statusFilter,
            ],
        ]);
    }
}
