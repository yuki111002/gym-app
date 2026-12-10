<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class ServicePackage extends Model
{
    public const ACTIVE_CATALOG_CACHE_KEY = 'catalog:packages:active';

    public const CATALOG_CACHE_TTL_SECONDS = 300;

    /**
     * @var array<string, list<string>>
     */
    public const DEFAULT_PERKS = [
        '1-on-1 Coaching Package' => [
            '4x private 60-minute 1-on-1 coaching sessions (weekly)',
            'Custom strength/hypertrophy program & macro targets',
            'Full 30-day access to strength floor, free weights & cardio zone',
            'Bi-weekly body composition & progress check-ins',
            'Direct coach form feedback & workout log reviews',
        ],
        'Monthly Gym Membership' => [
            'Unlimited 30-day access to strength floor, racks & cardio zone',
            'Daily rotating QR attendance check-in pass',
            'Locker room, shower & changing area access',
            'Member access to front-desk merch & supplement pickup',
            'Flexible renewal — upgrade or pause anytime',
        ],
        '3-Month Membership' => [
            'Full unlimited gym floor & equipment access for 90 days',
            'Save ₱600 compared to three separate monthly plans',
            '1x complimentary initial fitness & movement assessment',
            'Daily rotating QR attendance check-in pass',
            '1x complimentary guest day pass per month',
        ],
    ];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'package_type',
        'description',
        'duration_days',
        'price_cents',
        'is_active',
    ];

    protected static function booted(): void
    {
        static::saved(static fn (): bool => self::flushCatalogCache());
        static::deleted(static fn (): bool => self::flushCatalogCache());
    }

    public static function formatPhp(int $priceCents): string
    {
        return '₱'.number_format($priceCents / 100, 2);
    }

    /**
     * @return list<string>
     */
    public static function perksFor(string $name, ?string $description = null): array
    {
        if (isset(self::DEFAULT_PERKS[$name])) {
            return self::DEFAULT_PERKS[$name];
        }

        return array_values(array_filter([
            $description,
            'Full strength floor & cardio access',
            'Daily rotating QR attendance check-in pass',
        ]));
    }

    /**
     * @return list<array{
     *     id: int,
     *     name: string,
     *     package_type: string,
     *     description: string|null,
     *     duration_days: int,
     *     price_cents: int,
     *     price: string,
     *     perks: list<string>,
     *     is_active: bool
     * }>
     */
    public static function activeCatalog(): array
    {
        return Cache::remember(
            self::ACTIVE_CATALOG_CACHE_KEY,
            self::CATALOG_CACHE_TTL_SECONDS,
            static fn (): array => static::query()
                ->select(['id', 'name', 'package_type', 'description', 'duration_days', 'price_cents', 'is_active'])
                ->where('is_active', true)
                ->orderBy('package_type')
                ->orderBy('price_cents')
                ->orderBy('id')
                ->get()
                ->map(static fn (self $pkg): array => [
                    'id' => $pkg->id,
                    'name' => $pkg->name,
                    'package_type' => $pkg->package_type,
                    'description' => $pkg->description,
                    'duration_days' => $pkg->duration_days,
                    'price_cents' => $pkg->price_cents,
                    'price' => self::formatPhp($pkg->price_cents),
                    'perks' => self::perksFor($pkg->name, $pkg->description),
                    'is_active' => $pkg->is_active,
                ])
                ->all(),
        );
    }

    public static function flushCatalogCache(): bool
    {
        return Cache::forget(self::ACTIVE_CATALOG_CACHE_KEY);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'duration_days' => 'integer',
            'price_cents' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
