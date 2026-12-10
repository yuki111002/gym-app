<?php

use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ServerTimingMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->web(
            prepend: [
                ServerTimingMiddleware::class,
            ],
            append: [
                HandleInertiaRequests::class,
            ],
        );

        $middleware->alias([
            'role' => EnsureRole::class,
        ]);

        $middleware->redirectUsersTo(fn (Request $request): string => $request->user()?->isPersonnel()
            ? '/personnel/dashboard'
            : '/dashboard');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            $status = $response->getStatusCode();

            if (! app()->environment(['local', 'testing']) && in_array($status, [403, 404, 500, 503], true)) {
                $message = match ($status) {
                    403 => 'Forbidden',
                    404 => 'Not Found',
                    503 => 'Service Unavailable',
                    default => 'Server Error',
                };

                return Inertia::render('Error', [
                    'error' => [
                        'status' => $status,
                        'message' => $message,
                    ],
                ])->toResponse($request)->setStatusCode($status);
            }

            return $response;
        });
    })->create();
