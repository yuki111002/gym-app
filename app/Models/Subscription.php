<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Subscription extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'service_package_id',
        'status',
        'starts_at',
        'ends_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function servicePackage(): BelongsTo
    {
        return $this->belongsTo(ServicePackage::class);
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function latestSummaryForUser(int $userId): ?array
    {
        $subscription = static::query()
            ->with('servicePackage')
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->first();

        if (! $subscription) {
            return null;
        }

        $package = $subscription->servicePackage;

        return [
            'id' => $subscription->id,
            'status' => $subscription->status,
            'package_name' => $package?->name ?? 'Package',
            'package_type' => $package?->package_type ?? 'membership',
            'duration_days' => $package?->duration_days ?? 0,
            'price_cents' => $package?->price_cents ?? 0,
            'starts_at' => $subscription->starts_at?->toISOString(),
            'ends_at' => $subscription->ends_at?->toISOString(),
        ];
    }
}
