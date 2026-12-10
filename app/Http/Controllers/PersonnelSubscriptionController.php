<?php

namespace App\Http\Controllers;

use App\Models\ServicePackage;
use App\Models\Subscription;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PersonnelSubscriptionController extends Controller
{
    public function update(Request $request, Subscription $subscription): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:active,expired'],
        ]);

        if ($validated['status'] === 'active') {
            $package = ServicePackage::findOrFail($subscription->service_package_id);
            $now = now();

            $subscription->update([
                'status' => 'active',
                'starts_at' => $now,
                'ends_at' => $now->copy()->addDays($package->duration_days),
            ]);

            return back()->with('status', 'Subscription approved and activated.');
        }

        $subscription->update(['status' => 'expired']);

        return back()->with('status', 'Subscription marked as expired.');
    }
}
