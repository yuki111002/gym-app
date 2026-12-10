<?php

namespace App\Http\Controllers;

use App\Models\AttendanceLog;
use App\Services\AttendanceTokenService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PersonnelAttendanceController extends Controller
{
    public function index(Request $request, AttendanceTokenService $tokens): Response
    {
        $qrDate = $tokens->currentDateIso();
        $qrToken = $tokens->currentToken();

        $allRows = AttendanceLog::query()
            ->with('user')
            ->orderByDesc('checked_in_at')
            ->orderByDesc('id')
            ->limit(200)
            ->get()
            ->map(fn (AttendanceLog $log): array => [
                'id' => $log->id,
                'user_id' => $log->user_id,
                'member_name' => $log->user?->name ?? "Member #{$log->user_id}",
                'member_email' => $log->user?->email ?? '',
                'status' => $log->status,
                'checked_in_at' => $log->checked_in_at?->toISOString(),
                '_date_utc' => $log->checked_in_at?->copy()->utc()->format('Y-m-d'),
            ]);

        $dateFilter = trim((string) $request->query('date', ''));
        $statusFilter = match ($request->query('status')) {
            'valid' => 'valid',
            'denied_expired' => 'denied_expired',
            default => 'all',
        };

        $dateFiltered = $dateFilter === ''
            ? $allRows
            : $allRows->filter(fn (array $row): bool => $row['_date_utc'] === $dateFilter)->values();

        $counts = [
            'all' => $dateFiltered->count(),
            'valid' => $dateFiltered->where('status', 'valid')->count(),
            'denied_expired' => $dateFiltered->where('status', 'denied_expired')->count(),
        ];

        $logs = ($statusFilter === 'all'
            ? $dateFiltered
            : $dateFiltered->where('status', $statusFilter)->values())
            ->map(function (array $row): array {
                unset($row['_date_utc']);

                return $row;
            })
            ->all();

        return Inertia::render('Personnel/Attendance', [
            'qr_token' => $qrToken,
            'qr_date' => $qrDate,
            'logs' => $logs,
            'counts' => $counts,
            'filters' => [
                'date' => $dateFilter,
                'status' => $statusFilter,
            ],
        ]);
    }
}
