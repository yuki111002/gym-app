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
            ->leftJoin('service_packages', 'service_packages.id', '=', 'subscriptions.service_package_id')
            ->where('subscriptions.user_id', $userId)
            ->orderByDesc('subscriptions.created_at')
            ->orderByDesc('subscriptions.id')
            ->select([
                'subscriptions.id',
                'subscriptions.status',
                'subscriptions.starts_at',
                'subscriptions.ends_at',
                'service_packages.name as package_name',
                'service_packages.package_type',
                'service_packages.duration_days',
                'service_packages.price_cents',
            ])
            ->first();

        if (! $subscription) {
            return null;
        }

        return [
            'id' => $subscription->id,
            'status' => $subscription->status,
            'package_name' => $subscription->package_name ?? 'Package',
            'package_type' => $subscription->package_type ?? 'membership',
            'duration_days' => (int) ($subscription->duration_days ?? 0),
            'price_cents' => (int) ($subscription->price_cents ?? 0),
            'starts_at' => $subscription->starts_at?->toISOString(),
            'ends_at' => $subscription->ends_at?->toISOString(),
        ];
    }
}
