<?php

namespace Tests\Feature;

use App\Console\Commands\SyncEphemeralTables;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class SyncEphemeralTablesCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_command_exits_cleanly_and_preserves_sessions_idempotently_on_sqlite(): void
    {
        DB::table('sessions')->insert([
            'id' => 'existing-session-id',
            'user_id' => null,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'payload' => base64_encode('{}'),
            'last_activity' => time(),
        ]);

        $this->artisan('app:sync-ephemeral-tables')->assertSuccessful();
        $this->artisan('app:sync-ephemeral-tables')->assertSuccessful();

        $this->assertDatabaseHas('sessions', ['id' => 'existing-session-id']);
    }

    public function test_timestamp_column_detection_matches_legacy_postgres_types(): void
    {
        $this->assertTrue(SyncEphemeralTables::isTimestampType('timestamp without time zone'));
        $this->assertTrue(SyncEphemeralTables::isTimestampType('timestamp with time zone'));
        $this->assertFalse(SyncEphemeralTables::isTimestampType('integer'));
        $this->assertFalse(SyncEphemeralTables::isTimestampType(null));
    }
}
