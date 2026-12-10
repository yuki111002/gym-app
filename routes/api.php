<?php

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Route;

Route::get('/version', fn (): JsonResponse => response()->json([
    'laravel' => app()->version(),
]));
