<?php

namespace Tests\Unit;

use App\Services\AttendanceTokenService;
use Tests\TestCase;

class AttendanceTokenServiceTest extends TestCase
{
    public function test_token_matches_expected_hmac_sha256_format_and_validates_constant_time(): void
    {
        config(['app.key' => 'base64:test-secret-key']);
        $this->travelTo(now('UTC')->setDate(2026, 12, 10)->setTime(12, 0));

        $service = new AttendanceTokenService;
        $token = $service->currentToken();

        $expectedDigest = hash_hmac('sha256', 'gymbro-attendance:2026-12-10', 'base64:test-secret-key', true);
        $expectedSig = strtoupper(bin2hex(substr($expectedDigest, 0, 8)));

        $this->assertSame("GYM-2026-12-10-{$expectedSig}", $token);
        $this->assertTrue($service->isValidToday($token));
        $this->assertTrue($service->isValidToday('  '.strtolower($token).'  '));
        $this->assertFalse($service->isValidToday($service->tokenForDate('2026-12-09')));
        $this->assertFalse($service->isValidToday('GYM-INVALID-TOKEN'));
    }
}
