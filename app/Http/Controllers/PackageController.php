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

        return Inertia::render('Packages/Index', [
            'packages' => ServicePackage::activeCatalog(),
            'subscription' => Subscription::latestSummaryForUser($user->id),
        ]);
    }
}
