<?php

namespace Tests\Feature;

use App\Models\AttendanceLog;
use App\Models\ServicePackage;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AttendanceTest extends TestCase
{
    use RefreshDatabase;

    private function fetchTodaysQrToken(User $staff): string
    {
        $captured = '';

        $this->actingAs($staff)
            ->get('/personnel/attendance')
            ->assertOk()
            ->assertInertia(function (Assert $page) use (&$captured) {
                $page->component('Personnel/Attendance')
                    ->where('qr_token', function (string $token) use (&$captured): bool {
                        $captured = $token;

                        return $captured !== '';
                    });
            });

        return $captured;
    }

    public function test_active_member_scanning_valid_token_records_valid_attendance_log(): void
    {
        $staff = User::factory()->personnel()->create();
        $member = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        $now = now();
        Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => $now->copy()->subDays(2),
            'ends_at' => $now->copy()->addDays(28),
        ]);

        $token = $this->fetchTodaysQrToken($staff);

        $this->actingAs($member)
            ->post('/attendance/check-in', ['token' => $token])
            ->assertRedirect('/attendance/scan')
            ->assertSessionHas('status', 'Check-in confirmed. Enjoy your workout.');

        $log = AttendanceLog::where('user_id', $member->id)->first();
        $this->assertNotNull($log);
        $this->assertSame('valid', $log->status);

        $this->actingAs($member)
            ->get('/attendance/scan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Attendance/Scan')
                ->has('logs', 1)
                ->where('logs.0.status', 'valid')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Check-in confirmed. Enjoy your workout.')
                ->hasFlash('check_in_status', 'valid')
            );
    }

    public function test_unsubscribed_pending_and_expired_members_cannot_check_in_and_record_zero_logs(): void
    {
        $staff = User::factory()->personnel()->create();
        $unsubscribed = User::factory()->create();
        $pendingMember = User::factory()->create();
        $expiredMember = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 150000,
            'is_active' => true,
        ]);

        $now = now();
        Subscription::create([
            'user_id' => $pendingMember->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        Subscription::create([
            'user_id' => $expiredMember->id,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => $now->copy()->subDays(31),
            'ends_at' => $now->copy()->subDay(),
        ]);

        $token = $this->fetchTodaysQrToken($staff);

        foreach ([$unsubscribed, $pendingMember, $expiredMember] as $blockedMember) {
            $this->actingAs($blockedMember)
                ->get('/attendance/scan')
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Attendance/Scan')
                    ->where('has_active_membership', false)
                );

            $this->actingAs($blockedMember)
                ->post('/attendance/check-in', ['token' => $token])
                ->assertSessionHasErrors('token');

            $this->assertSame(0, AttendanceLog::where('user_id', $blockedMember->id)->count());
        }
    }

    public function test_invalid_or_previous_day_token_is_rejected_without_logging(): void
    {
        $this->freezeSecond();
        $staff = User::factory()->personnel()->create();
        $member = User::factory()->create();
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 4900,
            'is_active' => true,
        ]);

        $now = now();
        Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'active',
            'starts_at' => $now,
            'ends_at' => $now->copy()->addDays(30),
        ]);

        $yesterdaysToken = $this->fetchTodaysQrToken($staff);

        $this->travel(1)->days();

        $this->actingAs($member)
            ->post('/attendance/check-in', ['token' => $yesterdaysToken])
            ->assertSessionHasErrors('token');

        $this->actingAs($member)
            ->post('/attendance/check-in', ['token' => 'GYM-INVALID-TOKEN'])
            ->assertSessionHasErrors('token');

        $this->assertSame(0, AttendanceLog::where('user_id', $member->id)->count());
    }

    public function test_personnel_can_view_daily_qr_and_filter_attendance_logs(): void
    {
        $this->freezeSecond();
        $staff = User::factory()->personnel()->create();
        $memberA = User::factory()->create(['name' => 'Alex Valid']);
        $memberB = User::factory()->create(['name' => 'Jordan Expired']);

        $now = now('UTC');
        $todayDate = $now->format('Y-m-d');

        AttendanceLog::create([
            'user_id' => $memberA->id,
            'status' => 'valid',
            'checked_in_at' => $now,
        ]);

        AttendanceLog::create([
            'user_id' => $memberB->id,
            'status' => 'denied_expired',
            'checked_in_at' => $now->copy()->subDay(),
        ]);

        $this->actingAs($staff)
            ->get('/personnel/attendance')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Personnel/Attendance')
                ->where('qr_date', $todayDate)
                ->has('qr_token')
                ->has('logs', 2)
            );

        $this->actingAs($staff)
            ->get('/personnel/attendance?status=valid')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Personnel/Attendance')
                ->has('logs', 1)
                ->where('logs.0.member_name', 'Alex Valid')
                ->where('logs.0.status', 'valid')
            );

        $this->actingAs($staff)
            ->get("/personnel/attendance?date={$todayDate}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Personnel/Attendance')
                ->has('logs', 1)
                ->where('logs.0.status', 'valid')
            );
    }

    public function test_members_are_forbidden_from_personnel_attendance_route(): void
    {
        $member = User::factory()->create();

        $this->actingAs($member)
            ->get('/personnel/attendance')
            ->assertForbidden();
    }

    public function test_guests_are_redirected_from_attendance_routes(): void
    {
        $this->get('/attendance/scan')->assertRedirect('/login');
        $this->post('/attendance/check-in')->assertRedirect('/login');
        $this->get('/personnel/attendance')->assertRedirect('/login');
    }
}
