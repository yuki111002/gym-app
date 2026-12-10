<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckInRequest;
use App\Models\AttendanceLog;
use App\Models\Subscription;
use App\Models\User;
use App\Services\AttendanceTokenService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->isPersonnel()) {
            return redirect('/personnel/attendance');
        }

        $logs = AttendanceLog::query()
            ->select(['id', 'user_id', 'status', 'checked_in_at'])
            ->where('user_id', $user->id)
            ->orderByDesc('checked_in_at')
            ->orderByDesc('id')
            ->limit(20)
            ->get();

        return Inertia::render('Attendance/Scan', [
            'logs' => $logs,
            'subscription' => Subscription::latestSummaryForUser($user->id),
        ]);
    }

    public function store(CheckInRequest $request, AttendanceTokenService $tokens): RedirectResponse
    {
        if (! $tokens->isValidToday($request->validated('token'))) {
            throw ValidationException::withMessages([
                'token' => "Invalid or expired check-in QR code. Please scan today's front-desk code.",
            ]);
        }

        $userId = $request->user()->id;

        [$status, $message] = DB::transaction(function () use ($userId): array {
            $now = now();
            $hasActiveSubscription = Subscription::query()
                ->where('user_id', $userId)
                ->where('status', 'active')
                ->where('ends_at', '>', $now)
                ->exists();

            if ($hasActiveSubscription) {
                $status = 'valid';
                $message = 'Check-in confirmed! Enjoy your workout.';
            } else {
                $status = 'denied_expired';
                $message = 'Check-in denied: no active membership found. Please avail or renew a package.';
            }

            AttendanceLog::create([
                'user_id' => $userId,
                'status' => $status,
                'checked_in_at' => $now,
            ]);

            return [$status, $message];
        });

        Inertia::flash([
            'check_in_status' => $status,
            'check_in_message' => $message,
        ]);

        return redirect('/attendance/scan');
    }
}
