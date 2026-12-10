<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class ApiVersionController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'laravel' => app()->version(),
        ]);
    }
}
