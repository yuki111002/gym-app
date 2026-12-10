<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSubscriptionStatusRequest;
use App\Models\ServicePackage;
use App\Models\Subscription;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class PersonnelSubscriptionController extends Controller
{
    public function update(UpdateSubscriptionStatusRequest $request, Subscription $subscription): RedirectResponse
    {
        $status = $request->validated('status');

        if ($status === 'active') {
            DB::transaction(function () use ($subscription): void {
                $package = ServicePackage::findOrFail($subscription->service_package_id);
                $now = now();

                $subscription->update([
                    'status' => 'active',
                    'starts_at' => $now,
                    'ends_at' => $now->copy()->addDays($package->duration_days),
                ]);
            });

            return back()->with('status', 'Subscription approved and activated.');
        }

        DB::transaction(function () use ($subscription): void {
            $subscription->update(['status' => 'expired']);
        });

        return back()->with('status', 'Subscription marked as expired.');
    }
}
