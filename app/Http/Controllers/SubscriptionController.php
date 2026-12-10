<?php

namespace App\Http\Controllers;

use App\Models\ServicePackage;
use App\Models\Subscription;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class SubscriptionController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'service_package_id' => ['required', 'integer', 'exists:service_packages,id'],
        ]);

        $package = ServicePackage::findOrFail($validated['service_package_id']);

        if (! $package->is_active) {
            throw ValidationException::withMessages([
                'service_package_id' => 'This package is no longer available.',
            ]);
        }

        Subscription::create([
            'user_id' => $request->user()->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        return redirect('/dashboard')->with(
            'status',
            'Subscription request submitted and is pending personnel approval.',
        );
    }
}
