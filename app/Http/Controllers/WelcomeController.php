<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ServicePackage;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    private const FEATURED_LIMIT = 6;

    public function show(): Response
    {
        return Inertia::render('Welcome', [
            'products' => array_slice(Product::activeCatalog(), 0, self::FEATURED_LIMIT),
            'packages' => array_slice(ServicePackage::activeCatalog(), 0, self::FEATURED_LIMIT),
        ]);
    }
}
