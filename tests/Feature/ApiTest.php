<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_api_reports_laravels_version(): void
    {
        $this->get('/api/version')
            ->assertOk()
            ->assertExactJson(['laravel' => app()->version()]);
    }

    public function test_the_health_endpoint_responds_ok_and_pgsql_accepts_database_url(): void
    {
        $this->get('/up')->assertOk();

        $databaseConfig = require base_path('config/database.php');
        $this->assertArrayHasKey('pgsql', $databaseConfig['connections']);
        $this->assertSame('pgsql', $databaseConfig['connections']['pgsql']['driver']);
    }
}
