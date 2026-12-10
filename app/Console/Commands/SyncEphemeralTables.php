<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SyncEphemeralTables extends Command
{
    protected $signature = 'app:sync-ephemeral-tables';

    protected $description = 'Align legacy laravel-rust ephemeral PostgreSQL tables (sessions, cache, cache_locks, password_reset_tokens) to Laravel 13 schema';

    public function handle(): int
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return self::SUCCESS;
        }

        $columnTypes = $this->fetchEphemeralColumnTypes();

        $needsRebuild = self::isTimestampType($columnTypes['sessions.last_activity'] ?? null)
            || self::isTimestampType($columnTypes['cache.expiration'] ?? null)
            || self::isTimestampType($columnTypes['cache_locks.expiration'] ?? null);

        if ($needsRebuild) {
            DB::transaction(function (): void {
                Schema::dropIfExists('sessions');
                Schema::dropIfExists('cache');
                Schema::dropIfExists('cache_locks');

                $this->createSessionsTable();
                $this->createCacheTables();
            });

            $this->info('Recreated sessions, cache, and cache_locks with integer timestamp columns.');
        } else {
            if (! Schema::hasTable('sessions')) {
                $this->createSessionsTable();
            }

            if (! Schema::hasTable('cache') || ! Schema::hasTable('cache_locks')) {
                $this->createCacheTables();
            }
        }

        if (! Schema::hasTable('password_reset_tokens')) {
            Schema::create('password_reset_tokens', function (Blueprint $table): void {
                $table->string('email')->primary();
                $table->string('token');
                $table->timestamp('created_at')->nullable();
            });
        }

        return self::SUCCESS;
    }

    public static function isTimestampType(?string $dataType): bool
    {
        return $dataType !== null && str_contains(strtolower($dataType), 'timestamp');
    }

    /**
     * @return array<string, string>
     */
    private function fetchEphemeralColumnTypes(): array
    {
        $rows = DB::select(
            "SELECT table_name, column_name, data_type
             FROM information_schema.columns
             WHERE table_schema = current_schema()
               AND (
                    (table_name = 'sessions' AND column_name = 'last_activity')
                 OR (table_name = 'cache' AND column_name = 'expiration')
                 OR (table_name = 'cache_locks' AND column_name = 'expiration')
               )"
        );

        $types = [];
        foreach ($rows as $row) {
            $types["{$row->table_name}.{$row->column_name}"] = (string) $row->data_type;
        }

        return $types;
    }

    private function createSessionsTable(): void
    {
        Schema::create('sessions', function (Blueprint $table): void {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    private function createCacheTables(): void
    {
        if (! Schema::hasTable('cache')) {
            Schema::create('cache', function (Blueprint $table): void {
                $table->string('key')->primary();
                $table->mediumText('value');
                $table->integer('expiration')->index();
            });
        }

        if (! Schema::hasTable('cache_locks')) {
            Schema::create('cache_locks', function (Blueprint $table): void {
                $table->string('key')->primary();
                $table->string('owner');
                $table->integer('expiration')->index();
            });
        }
    }
}
