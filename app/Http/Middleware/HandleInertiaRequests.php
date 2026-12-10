<?php

namespace App\Http\Middleware;

use App\Services\CartService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     */
    protected $rootView = 'app';

    public function __construct(private readonly CartService $cart) {}

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        Inertia::encryptHistory();

        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'status' => fn () => $request->session()->get('status'),
            'flash' => function () use ($request): ?array {
                $success = $request->session()->get('status');
                $error = $request->session()->get('error');
                $info = $request->session()->get('info');

                if (! $success && ! $error && ! $info) {
                    return null;
                }

                return [
                    'id' => (string) Str::uuid(),
                    'success' => is_string($success) ? $success : null,
                    'error' => is_string($error) ? $error : null,
                    'info' => is_string($info) ? $info : null,
                ];
            },
            'cart_count' => fn () => $this->cart->count($request->session()),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ] : null,
            ],
        ];
    }
}
