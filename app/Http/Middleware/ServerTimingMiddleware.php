<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class ServerTimingMiddleware
{
    private static ?int $registeredDbObjectId = null;

    private static int $handledRequests = 0;

    private static bool $active = false;

    private static float $dbMs = 0.0;

    private static int $queryCount = 0;

    public function handle(Request $request, Closure $next): Response
    {
        self::registerListenerOnce();
        $bootState = ++self::$handledRequests === 1 ? 'cold' : 'warm';

        $previous = [self::$active, self::$dbMs, self::$queryCount];
        self::$active = true;
        self::$dbMs = 0.0;
        self::$queryCount = 0;
        $startNs = hrtime(true);

        try {
            $response = $next($request);
        } finally {
            $totalMs = (hrtime(true) - $startNs) / 1_000_000;
            $dbMs = self::$dbMs;
            $queries = self::$queryCount;
            [self::$active, self::$dbMs, self::$queryCount] = $previous;
        }

        $header = sprintf(
            'app;dur=%.2f, db;dur=%.2f, queries;desc="%d", boot;desc="%s"',
            $totalMs,
            $dbMs,
            $queries,
            $bootState,
        );

        $response->headers->set('Server-Timing', $header);

        return $response;
    }

    private static function registerListenerOnce(): void
    {
        $dbManager = DB::getFacadeRoot();
        $dbId = $dbManager ? spl_object_id($dbManager) : null;

        if ($dbId !== null && self::$registeredDbObjectId === $dbId) {
            return;
        }

        // Register once per DatabaseManager instance so Octane workers never leak listeners.
        DB::listen(static function (QueryExecuted $query): void {
            if (! self::$active) {
                return;
            }

            self::$dbMs += (float) ($query->time ?? 0.0);
            self::$queryCount++;
        });

        self::$registeredDbObjectId = $dbId;
        self::$handledRequests = 0;
    }
}
