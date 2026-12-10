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

        $hasActiveMembership = Subscription::hasActiveForUser($user->id);

        $logs = $hasActiveMembership
            ? AttendanceLog::query()
                ->select(['id', 'user_id', 'status', 'checked_in_at'])
                ->where('user_id', $user->id)
                ->orderByDesc('checked_in_at')
                ->orderByDesc('id')
                ->limit(20)
                ->get()
            : [];

        return Inertia::render('Attendance/Scan', [
            'logs' => $logs,
            'subscription' => Subscription::latestSummaryForUser($user->id),
            'has_active_membership' => $hasActiveMembership,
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

        DB::transaction(function () use ($userId): void {
            if (! Subscription::hasActiveForUser($userId)) {
                throw ValidationException::withMessages([
                    'token' => 'An active membership is required for QR check-in. Wait for front-desk approval or select a package.',
                ]);
            }

            AttendanceLog::create([
                'user_id' => $userId,
                'status' => 'valid',
                'checked_in_at' => now(),
            ]);
        });

        Inertia::flash([
            'check_in_status' => 'valid',
            'check_in_message' => 'Check-in confirmed. Enjoy your workout.',
        ]);

        return redirect('/attendance/scan')->with('status', 'Check-in confirmed. Enjoy your workout.');
    }
}
