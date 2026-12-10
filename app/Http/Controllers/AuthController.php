<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Auth\SessionGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $email = $request->validated('email');
        $key = "login:{$email}|{$request->ip()}";

        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);

            throw ValidationException::withMessages([
                'email' => __('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => (int) ceil($seconds / 60),
                ]),
            ]);
        }

        $remember = $request->boolean('remember');

        if (! Auth::attempt(
            ['email' => $email, 'password' => $request->validated('password')],
            $remember,
        )) {
            RateLimiter::hit($key, 60);

            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate(true);

        /** @var User $user */
        $user = $request->user();

        if (! $remember) {
            if ($user->remember_token !== null) {
                $user->forceFill(['remember_token' => null])->save();
            }

            /** @var SessionGuard $guard */
            $guard = Auth::guard('web');
            Cookie::queue(Cookie::forget($guard->getRecallerName()));
        }

        return redirect($user->isPersonnel() ? '/personnel/dashboard' : '/dashboard')
            ->with('status', 'Signed in successfully.');
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(RegisterRequest $request): RedirectResponse
    {
        $user = User::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'role' => 'member',
            'password' => $request->validated('password'),
        ]);

        Auth::login($user);
        $request->session()->regenerate(true);

        return redirect('/dashboard')
            ->with('status', 'Account created. Welcome to GymBro.');
    }

    public function logout(Request $request): RedirectResponse
    {
        /** @var SessionGuard $guard */
        $guard = Auth::guard('web');

        /** @var User|null $user */
        $user = $request->user();

        $guard->logout();

        if ($user && $user->remember_token !== null) {
            $user->forceFill(['remember_token' => null])->save();
        }

        $request->session()->invalidate();
        $request->session()->regenerateToken();
        Inertia::clearHistory();

        Cookie::queue(Cookie::forget($guard->getRecallerName()));

        return redirect('/login')->with('status', 'You have been signed out.');
    }
}
