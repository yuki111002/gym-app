<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Product extends Model
{
    public const ACTIVE_CATALOG_CACHE_KEY = 'catalog:products:active';

    public const CATALOG_CACHE_TTL_SECONDS = 300;

    /**
     * Fallback local studio images for seeded products whose rows predate image_url population.
     *
     * @var array<string, string>
     */
    public const DEFAULT_IMAGES = [
        'Gym Bro Oversized Pump Tee' => '/images/products/oversized-pump-tee.webp',
        'High-Waist Performance Leggings' => '/images/products/performance-leggings.webp',
        'Heavy-Duty Lifting Straps' => '/images/products/lifting-straps.webp',
        'Creatine Monohydrate 300g' => '/images/products/creatine-monohydrate.webp',
        'Whey Protein Isolate' => '/images/products/whey-protein-isolate.webp',
        'High-Stim Pre-Workout' => '/images/products/pre-workout.webp',
    ];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'category',
        'description',
        'price_cents',
        'stock',
        'variant',
        'image_url',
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
     * @return list<array{
     *     id: int,
     *     name: string,
     *     category: string,
     *     description: string|null,
     *     price_cents: int,
     *     price: string,
     *     stock: int,
     *     variant: string|null,
     *     image_url: string,
     *     is_active: bool
     * }>
     */
    public static function activeCatalog(): array
    {
        return Cache::remember(
            self::ACTIVE_CATALOG_CACHE_KEY,
            self::CATALOG_CACHE_TTL_SECONDS,
            static fn (): array => static::query()
                ->select(['id', 'name', 'category', 'description', 'price_cents', 'stock', 'variant', 'image_url', 'is_active'])
                ->where('is_active', true)
                ->orderBy('category')
                ->orderBy('name')
                ->orderBy('id')
                ->get()
                ->map(static fn (self $product): array => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'category' => $product->category,
                    'description' => $product->description,
                    'price_cents' => $product->price_cents,
                    'price' => self::formatPhp($product->price_cents),
                    'stock' => $product->stock,
                    'variant' => $product->variant,
                    'image_url' => $product->resolvedImageUrl(),
                    'is_active' => $product->is_active,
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
            'price_cents' => 'integer',
            'stock' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function resolvedImageUrl(): string
    {
        if (is_string($this->image_url) && $this->image_url !== '') {
            return $this->image_url;
        }

        if (isset(self::DEFAULT_IMAGES[$this->name])) {
            return self::DEFAULT_IMAGES[$this->name];
        }

        return $this->category === 'supplement'
            ? '/images/products/whey-protein-isolate.webp'
            : '/images/products/oversized-pump-tee.webp';
    }
}
