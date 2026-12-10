<?php

namespace App\Services;

class AttendanceTokenService
{
    private const FALLBACK_KEY = 'gymbro-dev-fallback-key';

    public function currentDateIso(): string
    {
        return now('UTC')->format('Y-m-d');
    }

    public function currentToken(): string
    {
        return $this->tokenForDate($this->currentDateIso());
    }

    public function tokenForDate(string $dateIso): string
    {
        $configuredKey = config('app.key');
        $key = is_string($configuredKey) && $configuredKey !== '' ? $configuredKey : self::FALLBACK_KEY;

        $digest = hash_hmac('sha256', "gymbro-attendance:{$dateIso}", $key, true);
        $shortSig = strtoupper(bin2hex(substr($digest, 0, 8)));

        return "GYM-{$dateIso}-{$shortSig}";
    }

    public function isValidToday(string $submitted): bool
    {
        $expected = $this->currentToken();
        $candidate = strtoupper(trim($submitted));

        return hash_equals($expected, $candidate);
    }
}
