<?php

namespace App\Http\Controllers;

use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PackageController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->isPersonnel()) {
            return redirect('/personnel/dashboard');
        }

        $packages = ServicePackage::query()
            ->select(['id', 'name', 'package_type', 'description', 'duration_days', 'price_cents', 'is_active'])
            ->where('is_active', true)
            ->orderBy('package_type')
            ->orderBy('price_cents')
            ->orderBy('id')
            ->get();

        return Inertia::render('Packages/Index', [
            'packages' => $packages,
            'subscription' => Subscription::latestSummaryForUser($user->id),
        ]);
    }
}
