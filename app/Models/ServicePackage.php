<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class ServicePackage extends Model
{
    public const ACTIVE_CATALOG_CACHE_KEY = 'catalog:packages:active';

    public const CATALOG_CACHE_TTL_SECONDS = 300;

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

    /**
     * @return list<array{
     *     id: int,
     *     name: string,
     *     package_type: string,
     *     description: string|null,
     *     duration_days: int,
     *     price_cents: int,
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
