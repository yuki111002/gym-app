<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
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
