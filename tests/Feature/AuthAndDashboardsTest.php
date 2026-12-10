<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Cookie\CookieValuePrefix;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\Cookie;
use Tests\TestCase;

class AuthAndDashboardsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_view_login_and_register_pages(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('auth.user', null)
            );

        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Register')
                ->where('auth.user', null)
            );
    }

    public function test_new_signups_default_to_member_role_and_redirect_to_member_dashboard(): void
    {
        $response = $this->post('/register', [
            'name' => 'Alex Rivera',
            'email' => 'Alex@GymBro.test',
            'password' => 'strong-password-123',
            'password_confirmation' => 'strong-password-123',
            'role' => 'personnel',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();

        $user = User::where('email', 'alex@gymbro.test')->first();
        $this->assertNotNull($user);
        $this->assertSame('Alex Rivera', $user->name);
        $this->assertSame('member', $user->role);
    }

    public function test_member_login_redirects_to_member_dashboard_and_shares_role_prop(): void
    {
        $member = User::factory()->create(['password' => 'password']);

        $response = $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($member);

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('auth.user.id', $member->id)
                ->where('auth.user.name', $member->name)
                ->where('auth.user.email', $member->email)
                ->where('auth.user.role', 'member')
                ->where('cart_count', 0)
                ->missing('subscription')
                ->missing('auth.user.password')
                ->missing('auth.user.remember_token')
            );
    }

    public function test_personnel_login_redirects_to_personnel_dashboard_and_shares_role_prop(): void
    {
        $staff = User::factory()->personnel()->create(['password' => 'password']);

        $response = $this->post('/login', [
            'email' => $staff->email,
            'password' => 'password',
        ]);

        $response->assertRedirect('/personnel/dashboard');
        $this->assertAuthenticatedAs($staff);

        $this->get('/personnel/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Personnel')
                ->where('auth.user.id', $staff->id)
                ->where('auth.user.role', 'personnel')
                ->missing('auth.user.password')
                ->missing('auth.user.remember_token')
            );
    }

    public function test_invalid_login_credentials_stay_guest(): void
    {
        $member = User::factory()->create(['password' => 'password']);

        $this->post('/login', [
            'email' => $member->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_guests_are_redirected_to_login_from_protected_dashboards(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->get('/personnel/dashboard')->assertRedirect('/login');
    }

    public function test_members_are_forbidden_from_personnel_routes(): void
    {
        $member = User::factory()->create();

        $this->actingAs($member)
            ->get('/personnel/dashboard')
            ->assertForbidden();
    }

    public function test_personnel_visiting_member_dashboard_are_redirected_to_personnel_dashboard(): void
    {
        $staff = User::factory()->personnel()->create();

        $this->actingAs($staff)
            ->get('/dashboard')
            ->assertRedirect('/personnel/dashboard');
    }

    public function test_authenticated_users_can_log_out(): void
    {
        $member = User::factory()->create(['password' => 'password']);

        $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
            'remember' => true,
        ])->assertRedirect('/dashboard');

        $this->assertNotNull($member->fresh()->remember_token);

        $response = $this->post('/logout');
        $response->assertRedirect('/login');
        $this->assertGuest();
        $this->assertNull($member->fresh()->remember_token);

        $recallerName = auth()->guard('web')->getRecallerName();
        $recallerCookie = $this->findResponseCookie($response->headers->getCookies(), $recallerName);
        $this->assertNotNull($recallerCookie);
        $this->assertLessThanOrEqual(time(), $recallerCookie->getExpiresTime());

        $sessionCookie = $this->findResponseCookie($response->headers->getCookies(), config('session.cookie'));
        $this->assertNotNull($sessionCookie);
        $this->assertLessThanOrEqual(time(), $sessionCookie->getExpiresTime());
    }

    public function test_login_with_remember_false_expires_session_on_close_and_forgets_recaller_cookie(): void
    {
        $member = User::factory()->create([
            'password' => 'password',
            'remember_token' => 'stale-remember-token',
        ]);

        $response = $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
            'remember' => false,
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($member);
        $this->assertNull($member->fresh()->remember_token);

        $sessionCookie = $this->findResponseCookie($response->headers->getCookies(), config('session.cookie'));
        $this->assertNotNull($sessionCookie);
        $this->assertSame(0, $sessionCookie->getExpiresTime(), 'Session cookie must expire on browser close when remember is false');

        $recallerName = auth()->guard('web')->getRecallerName();
        $recallerCookie = $this->findResponseCookie($response->headers->getCookies(), $recallerName);
        $this->assertNotNull($recallerCookie, 'Stale recaller cookie should be actively forgotten');
        $this->assertLessThanOrEqual(time(), $recallerCookie->getExpiresTime());
    }

    public function test_login_with_remember_true_sets_persistent_recaller_cookie(): void
    {
        $member = User::factory()->create([
            'password' => 'password',
            'remember_token' => null,
        ]);

        $response = $this->post('/login', [
            'email' => $member->email,
            'password' => 'password',
            'remember' => true,
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($member);
        $this->assertNotNull($member->fresh()->remember_token);

        $recallerName = auth()->guard('web')->getRecallerName();
        $recallerCookie = $this->findResponseCookie($response->headers->getCookies(), $recallerName);
        $this->assertNotNull($recallerCookie, 'Remember-me login must issue a persistent recaller cookie');
        $this->assertGreaterThan(time(), $recallerCookie->getExpiresTime());
    }

    public function test_proxied_https_login_persists_database_session_and_redirects_over_https(): void
    {
        config([
            'app.url' => 'https://gymbro-ph.vercel.app',
            'session.driver' => 'database',
            'session.secure' => null,
        ]);
        $this->resetSessionState();

        $member = User::factory()->create(['password' => 'password']);

        $proxyServer = [
            'REMOTE_ADDR' => '10.0.0.1',
            'HTTP_HOST' => 'gymbro-ph.vercel.app',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'gymbro-ph.vercel.app',
            'HTTP_X_FORWARDED_FOR' => '203.0.113.10',
        ];
        $cookieName = config('session.cookie');

        $loginPage = $this->withServerVariables($proxyServer)
            ->get('http://gymbro-ph.vercel.app/login');

        $loginPage->assertOk();
        $inertiaVersion = (string) ($loginPage->viewData('page')['version'] ?? '');

        $guestCookie = $this->findResponseCookie($loginPage->headers->getCookies(), $cookieName);
        $this->assertNotNull($guestCookie, 'GET /login should issue a session cookie');
        $guestSessionId = $this->decryptSessionCookie($cookieName, (string) $guestCookie->getValue());

        $loginResponse = $this->withServerVariables($proxyServer)
            ->withCredentials()
            ->withUnencryptedCookie($cookieName, (string) $guestCookie->getValue())
            ->postJson('http://gymbro-ph.vercel.app/login', [
                'email' => $member->email,
                'password' => 'password',
                'remember' => 'true',
            ], [
                'X-Inertia' => 'true',
                'Referer' => 'https://gymbro-ph.vercel.app/login',
                'Accept' => 'text/html, application/xhtml+xml',
            ]);

        $loginResponse->assertStatus(302);
        $this->assertSame(
            'https://gymbro-ph.vercel.app/dashboard',
            $loginResponse->headers->get('Location'),
            'Proxied HTTPS login must redirect to https://, not http://',
        );

        $authCookie = $this->findResponseCookie($loginResponse->headers->getCookies(), $cookieName);
        $this->assertNotNull($authCookie, 'POST /login must emit a Set-Cookie header for the session');
        $rawSetCookie = (string) $authCookie;
        $this->assertTrue($authCookie->isSecure(), "Session cookie should carry Secure attribute: {$rawSetCookie}");
        $this->assertTrue($authCookie->isHttpOnly(), "Session cookie should carry HttpOnly attribute: {$rawSetCookie}");
        $this->assertSame('lax', strtolower((string) $authCookie->getSameSite()), "Session cookie should carry SameSite=Lax: {$rawSetCookie}");

        $authSessionId = $this->decryptSessionCookie($cookieName, (string) $authCookie->getValue());
        $this->assertNotSame($guestSessionId, $authSessionId, 'POST /login must regenerate the session ID');

        $this->assertDatabaseMissing('sessions', ['id' => $guestSessionId]);
        $this->assertDatabaseHas('sessions', [
            'id' => $authSessionId,
            'user_id' => $member->id,
            'ip_address' => '203.0.113.10',
        ]);

        // Clear in-memory auth state so GET /dashboard must authenticate solely from the DB session cookie.
        $this->resetSessionState();

        $this->withServerVariables($proxyServer)
            ->withUnencryptedCookie($cookieName, (string) $authCookie->getValue())
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => $inertiaVersion,
            ])
            ->get('http://gymbro-ph.vercel.app/dashboard')
            ->assertOk()
            ->assertJsonPath('component', 'Dashboard/Member')
            ->assertJsonPath('props.auth.user.id', $member->id)
            ->assertJsonPath('props.auth.user.role', 'member');

        // Verify failed login without Referer redirects back over https:// and surfaces validation errors.
        $this->resetSessionState();
        $this->defaultCookies = [];
        $this->unencryptedCookies = [];

        $guestLoginPage = $this->withServerVariables($proxyServer)
            ->get('http://gymbro-ph.vercel.app/login');
        $guestLoginPage->assertOk();
        $guestLoginCookie = $this->findResponseCookie($guestLoginPage->headers->getCookies(), $cookieName);
        $this->assertNotNull($guestLoginCookie);

        $invalidResponse = $this->withServerVariables($proxyServer)
            ->withCredentials()
            ->withUnencryptedCookie($cookieName, (string) $guestLoginCookie->getValue())
            ->postJson('http://gymbro-ph.vercel.app/login', [
                'email' => $member->email,
                'password' => 'wrong-password',
            ], [
                'X-Inertia' => 'true',
                'Accept' => 'text/html, application/xhtml+xml',
            ]);

        $invalidResponse->assertStatus(302);
        $this->assertGuest();
        $this->assertSame(
            'https://gymbro-ph.vercel.app/login',
            $invalidResponse->headers->get('Location'),
            'Failed login redirect must stay on https://',
        );

        $invalidCookie = $this->findResponseCookie($invalidResponse->headers->getCookies(), $cookieName);
        $this->assertNotNull($invalidCookie);

        $this->resetSessionState();

        $this->withServerVariables($proxyServer)
            ->withUnencryptedCookie($cookieName, (string) $invalidCookie->getValue())
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => $inertiaVersion,
            ])
            ->get('http://gymbro-ph.vercel.app/login')
            ->assertOk()
            ->assertJsonPath('component', 'Auth/Login')
            ->assertJsonPath('props.errors.email', 'These credentials do not match our records.');

        $this->assertSame(1, DB::table('sessions')->where('id', $authSessionId)->count());
    }

    public function test_proxied_https_login_persists_cookie_session_and_shares_cart_count(): void
    {
        config([
            'app.url' => 'https://gymbro-ph.vercel.app',
            'session.driver' => 'cookie',
            'session.secure' => null,
        ]);
        $this->resetSessionState();

        $member = User::factory()->create(['password' => 'password']);

        $proxyServer = [
            'REMOTE_ADDR' => '10.0.0.1',
            'HTTP_HOST' => 'gymbro-ph.vercel.app',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_HOST' => 'gymbro-ph.vercel.app',
            'HTTP_X_FORWARDED_FOR' => '203.0.113.10',
        ];
        $cookieName = config('session.cookie');

        $loginPage = $this->withServerVariables($proxyServer)
            ->get('http://gymbro-ph.vercel.app/login');
        $loginPage->assertOk();
        $inertiaVersion = (string) ($loginPage->viewData('page')['version'] ?? '');

        $guestCookies = $this->collectResponseCookies($loginPage->headers->getCookies());
        $this->assertArrayHasKey($cookieName, $guestCookies);

        $loginResponse = $this->withServerVariables($proxyServer)
            ->withCredentials()
            ->withUnencryptedCookies($guestCookies)
            ->postJson('http://gymbro-ph.vercel.app/login', [
                'email' => $member->email,
                'password' => 'password',
            ], [
                'X-Inertia' => 'true',
                'Referer' => 'https://gymbro-ph.vercel.app/login',
                'Accept' => 'text/html, application/xhtml+xml',
            ]);

        $loginResponse->assertStatus(302);
        $this->assertSame('https://gymbro-ph.vercel.app/dashboard', $loginResponse->headers->get('Location'));

        $authCookies = array_merge($guestCookies, $this->collectResponseCookies($loginResponse->headers->getCookies()));
        $this->resetSessionState();

        $this->withServerVariables($proxyServer)
            ->withUnencryptedCookies($authCookies)
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => $inertiaVersion,
            ])
            ->get('http://gymbro-ph.vercel.app/dashboard')
            ->assertOk()
            ->assertJsonPath('component', 'Dashboard/Member')
            ->assertJsonPath('props.auth.user.id', $member->id)
            ->assertJsonPath('props.cart_count', 0)
            ->assertJsonMissingPath('props.subscription');

        $this->assertSame(0, DB::table('sessions')->count());
    }

    public function test_pgsql_connection_config_enables_persistent_pdo_when_requested(): void
    {
        $previousPersistent = $_ENV['DB_PERSISTENT'] ?? null;
        $previousAppEnv = $_ENV['APP_ENV'] ?? null;

        try {
            putenv('DB_PERSISTENT=true');
            $_ENV['DB_PERSISTENT'] = 'true';
            $config = require base_path('config/database.php');
            $this->assertTrue($config['connections']['pgsql']['options'][\PDO::ATTR_PERSISTENT] ?? false);

            putenv('DB_PERSISTENT=false');
            $_ENV['DB_PERSISTENT'] = 'false';
            $disabled = require base_path('config/database.php');
            $this->assertArrayNotHasKey(\PDO::ATTR_PERSISTENT, $disabled['connections']['pgsql']['options'] ?? []);

            putenv('DB_PERSISTENT');
            unset($_ENV['DB_PERSISTENT']);
            putenv('APP_ENV=production');
            $_ENV['APP_ENV'] = 'production';
            $prodDefault = require base_path('config/database.php');
            $this->assertTrue($prodDefault['connections']['pgsql']['options'][\PDO::ATTR_PERSISTENT] ?? false);
        } finally {
            if ($previousPersistent === null) {
                putenv('DB_PERSISTENT');
                unset($_ENV['DB_PERSISTENT']);
            } else {
                putenv("DB_PERSISTENT={$previousPersistent}");
                $_ENV['DB_PERSISTENT'] = $previousPersistent;
            }

            if ($previousAppEnv === null) {
                putenv('APP_ENV');
                unset($_ENV['APP_ENV']);
            } else {
                putenv("APP_ENV={$previousAppEnv}");
                $_ENV['APP_ENV'] = $previousAppEnv;
            }
        }
    }

    /**
     * @param  array<int, Cookie>  $cookies
     * @return array<string, string>
     */
    private function collectResponseCookies(array $cookies): array
    {
        $collected = [];
        foreach ($cookies as $cookie) {
            if ($cookie->getValue() !== null) {
                $collected[$cookie->getName()] = (string) $cookie->getValue();
            }
        }

        return $collected;
    }

    /**
     * @param  array<int, Cookie>  $cookies
     */
    private function findResponseCookie(array $cookies, string $name): ?Cookie
    {
        foreach ($cookies as $cookie) {
            if ($cookie->getName() === $name) {
                return $cookie;
            }
        }

        return null;
    }

    private function decryptSessionCookie(string $cookieName, string $encryptedValue): string
    {
        $decrypted = Crypt::decrypt($encryptedValue, false);

        return CookieValuePrefix::remove($decrypted);
    }

    private function resetSessionState(): void
    {
        auth()->forgetGuards();
        app('session')->forgetDrivers();
        app()->forgetInstance('session.store');
        app()->forgetInstance('redirect');
        $this->flushHeaders();
    }
}
