<?php

use App\Http\Controllers\ApiVersionController;
use Illuminate\Support\Facades\Route;

Route::get('/version', ApiVersionController::class);
