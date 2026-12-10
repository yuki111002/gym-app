<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubscriptionRequest;
use App\Models\ServicePackage;
use App\Models\Subscription;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class SubscriptionController extends Controller
{
    public function store(StoreSubscriptionRequest $request): RedirectResponse
    {
        $packageId = (int) $request->validated('service_package_id');
        $userId = $request->user()->id;

        DB::transaction(function () use ($packageId, $userId): void {
            $package = ServicePackage::findOrFail($packageId);

            if (! $package->is_active) {
                throw ValidationException::withMessages([
                    'service_package_id' => 'This package is no longer available.',
                ]);
            }

            Subscription::create([
                'user_id' => $userId,
                'service_package_id' => $package->id,
                'status' => 'pending',
            ]);
        });

        return redirect('/dashboard')->with(
            'status',
            'Subscription request submitted and is pending personnel approval.',
        );
    }

    public function destroy(Subscription $subscription): RedirectResponse
    {
        Gate::authorize('cancel', $subscription);

        DB::transaction(function () use ($subscription): void {
            $locked = Subscription::query()
                ->whereKey($subscription->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== 'pending') {
                abort(403, 'Only pending subscription requests can be cancelled.');
            }

            $locked->update(['status' => 'cancelled']);
        });

        return back()->with('status', 'Pending subscription request cancelled.');
    }
}
