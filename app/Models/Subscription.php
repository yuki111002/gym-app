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

    public static function hasActiveForUser(int $userId): bool
    {
        return static::query()
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->where('ends_at', '>', now())
            ->exists();
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function latestSummaryForUser(int $userId): ?array
    {
        $subscription = static::query()
            ->leftJoin('service_packages', 'service_packages.id', '=', 'subscriptions.service_package_id')
            ->where('subscriptions.user_id', $userId)
            ->where('subscriptions.status', '!=', 'cancelled')
            ->orderByDesc('subscriptions.created_at')
            ->orderByDesc('subscriptions.id')
            ->select([
                'subscriptions.id',
                'subscriptions.service_package_id',
                'subscriptions.status',
                'subscriptions.created_at',
                'subscriptions.starts_at',
                'subscriptions.ends_at',
                'service_packages.name as package_name',
                'service_packages.package_type',
                'service_packages.duration_days',
                'service_packages.price_cents',
                'service_packages.description as package_description',
            ])
            ->first();

        if (! $subscription) {
            return null;
        }

        $packageName = $subscription->package_name ?? 'Package';
        $packageType = $subscription->package_type ?? 'membership';
        $durationDays = (int) ($subscription->duration_days ?? 0);
        $priceCents = (int) ($subscription->price_cents ?? 0);
        $description = $subscription->package_description;
        $expiresAt = $subscription->ends_at?->toISOString();

        return [
            'id' => $subscription->id,
            'status' => $subscription->status,
            'requested_at' => $subscription->created_at?->toISOString(),
            'starts_at' => $subscription->starts_at?->toISOString(),
            'ends_at' => $expiresAt,
            'expires_at' => $expiresAt,
            'can_cancel' => $subscription->status === 'pending',
            'package_name' => $packageName,
            'package_type' => $packageType,
            'duration_days' => $durationDays,
            'price_cents' => $priceCents,
            'package' => [
                'id' => (int) $subscription->service_package_id,
                'name' => $packageName,
                'type' => $packageType,
                'price_cents' => $priceCents,
                'price' => ServicePackage::formatPhp($priceCents),
                'duration_days' => $durationDays,
                'description' => $description,
                'perks' => ServicePackage::perksFor($packageName, $description),
            ],
        ];
    }
}
