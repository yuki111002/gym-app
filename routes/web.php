<?php

use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PackageController;
use App\Http\Controllers\PersonnelAttendanceController;
use App\Http\Controllers\PersonnelDashboardController;
use App\Http\Controllers\PersonnelInventoryController;
use App\Http\Controllers\PersonnelOrderController;
use App\Http\Controllers\PersonnelSubscriptionController;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\WelcomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [WelcomeController::class, 'show'])->name('welcome');
Route::get('/store', [StoreController::class, 'index'])->name('store.index');
Route::get('/products', [StoreController::class, 'index'])->name('products.index');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/dashboard', [DashboardController::class, 'show'])->name('dashboard');
    Route::get('/packages', [PackageController::class, 'index'])->name('packages.index');
    Route::post('/subscriptions', [SubscriptionController::class, 'store'])
        ->middleware('role:member')
        ->name('subscriptions.store');
    Route::delete('/subscriptions/{subscription}', [SubscriptionController::class, 'destroy'])
        ->middleware('role:member')
        ->name('subscriptions.destroy');
    Route::get('/attendance/scan', [AttendanceController::class, 'show'])->name('attendance.scan');
    Route::post('/attendance/check-in', [AttendanceController::class, 'store'])
        ->middleware('role:member')
        ->name('attendance.check-in');

    Route::middleware('role:member')->group(function () {
        Route::get('/cart', [CartController::class, 'show'])->name('cart.show');
        Route::post('/cart/items', [CartController::class, 'store'])->name('cart.items.store');
        Route::patch('/cart/items/{product}', [CartController::class, 'update'])->name('cart.items.update');
        Route::delete('/cart/items/{product}', [CartController::class, 'destroy'])->name('cart.items.destroy');
        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
    });

    Route::prefix('personnel')->middleware('role:personnel')->group(function () {
        Route::get('/dashboard', [PersonnelDashboardController::class, 'show'])->name('personnel.dashboard');
        Route::get('/clients', [PersonnelDashboardController::class, 'show'])->name('personnel.clients');
        Route::patch('/subscriptions/{subscription}', [PersonnelSubscriptionController::class, 'update'])
            ->name('personnel.subscriptions.update');
        Route::get('/attendance', [PersonnelAttendanceController::class, 'index'])->name('personnel.attendance');
        Route::get('/orders', [PersonnelOrderController::class, 'index'])->name('personnel.orders');
        Route::patch('/orders/{order}', [PersonnelOrderController::class, 'update'])
            ->name('personnel.orders.update');
        Route::get('/inventory', [PersonnelInventoryController::class, 'index'])->name('personnel.inventory');
        Route::patch('/inventory/{product}', [PersonnelInventoryController::class, 'update'])
            ->name('personnel.inventory.update');
    });
});
