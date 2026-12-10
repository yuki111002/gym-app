<?php

namespace Tests\Feature;

use App\Models\AttendanceLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ServicePackage;
use App\Models\Subscription;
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
        $response->assertSessionHas('status', 'Account created. Welcome to GymBro.');
        $this->assertAuthenticated();

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('status', 'Account created. Welcome to GymBro.')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Account created. Welcome to GymBro.')
                ->where('flash.error', null)
                ->where('flash.info', null)
            );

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
        $response->assertSessionHas('status', 'Signed in successfully.');
        $this->assertAuthenticatedAs($member);

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('status', 'Signed in successfully.')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'Signed in successfully.')
                ->where('flash.error', null)
                ->where('flash.info', null)
                ->where('auth.user.id', $member->id)
                ->where('auth.user.name', $member->name)
                ->where('auth.user.email', $member->email)
                ->where('auth.user.role', 'member')
                ->where('cart_count', 0)
                ->where('has_active_membership', false)
                ->where('attendance_summary', null)
                ->has('recent_orders', 0)
                ->missing('featured_products')
                ->missing('auth.user.password')
                ->missing('auth.user.remember_token')
                ->missing('auth.user.created_at')
                ->missing('auth.user.updated_at')
                ->missing('auth.user.email_verified_at')
            );
    }

    public function test_member_dashboard_gates_attendance_summary_by_active_membership_and_returns_recent_orders(): void
    {
        $member = User::factory()->create();
        $product = Product::create([
            'name' => 'Gym Bro Oversized Pump Tee',
            'category' => 'merch',
            'price_cents' => 85000,
            'stock' => 10,
            'variant' => 'Black / L',
            'is_active' => true,
        ]);
        $package = ServicePackage::create([
            'name' => 'Monthly Gym Membership',
            'package_type' => 'membership',
            'duration_days' => 30,
            'price_cents' => 150000,
            'is_active' => true,
        ]);

        $pending = Subscription::create([
            'user_id' => $member->id,
            'service_package_id' => $package->id,
            'status' => 'pending',
        ]);

        $now = now('UTC');
        AttendanceLog::create([
            'user_id' => $member->id,
            'status' => 'valid',
            'checked_in_at' => $now,
        ]);
        AttendanceLog::create([
            'user_id' => $member->id,
            'status' => 'valid',
            'checked_in_at' => $now->copy()->subDays(2),
        ]);

        $order = Order::create([
            'user_id' => $member->id,
            'total_cents' => 170000,
            'status' => 'pending',
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
            'unit_price_cents' => 85000,
        ]);

        // Pending membership -> has_active_membership is false, attendance_summary is null.
        $this->actingAs($member)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('has_active_membership', false)
                ->where('attendance_summary', null)
                ->has('recent_orders', 1)
                ->where('recent_orders.0.id', $order->id)
                ->where('recent_orders.0.total_cents', 170000)
                ->where('recent_orders.0.item_count', 2)
                ->missing('featured_products')
            );

        // Activate membership -> has_active_membership becomes true and attendance_summary populates.
        $pending->update([
            'status' => 'active',
            'starts_at' => $now->copy()->subDay(),
            'ends_at' => $now->copy()->addDays(29),
        ]);

        $this->actingAs($member)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Member')
                ->where('has_active_membership', true)
                ->where('attendance_summary.month_count', 2)
                ->where('attendance_summary.total_count', 2)
                ->where('attendance_summary.checked_in_today', true)
                ->where('attendance_summary.last_checked_in_at', fn ($v) => is_string($v) && $v !== '')
                ->has('attendance_summary.recent_dates', 2)
                ->missing('featured_products')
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
        $response->assertSessionHas('status', 'You have been signed out.');
        $this->assertGuest();
        $this->assertNull($member->fresh()->remember_token);

        $recallerName = auth()->guard('web')->getRecallerName();
        $recallerCookie = $this->findResponseCookie($response->headers->getCookies(), $recallerName);
        $this->assertNotNull($recallerCookie);
        $this->assertLessThanOrEqual(time(), $recallerCookie->getExpiresTime());

        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('auth.user', null)
                ->where('status', 'You have been signed out.')
                ->where('flash.id', fn ($id) => is_string($id) && $id !== '')
                ->where('flash.success', 'You have been signed out.')
                ->where('flash.error', null)
                ->where('flash.info', null)
            );
    }

    public function test_flash_prop_exposes_error_info_unique_ids_and_null_when_empty(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('status', null)
                ->where('flash', null)
            );

        $firstId = null;
        $this->withSession(['error' => 'Front-desk connection lost.'])
            ->get('/login')
            ->assertOk()
            ->assertInertia(function (Assert $page) use (&$firstId): void {
                $page
                    ->where('flash.id', function ($id) use (&$firstId): bool {
                        $firstId = $id;

                        return is_string($id) && $id !== '';
                    })
                    ->where('flash.success', null)
                    ->where('flash.error', 'Front-desk connection lost.')
                    ->where('flash.info', null);
            });

        $this->flushSession();

        $secondId = null;
        $this->withSession(['info' => 'Front desk closes at 10:00 PM.'])
            ->get('/login')
            ->assertOk()
            ->assertInertia(function (Assert $page) use (&$secondId): void {
                $page
                    ->where('flash.id', function ($id) use (&$secondId): bool {
                        $secondId = $id;

                        return is_string($id) && $id !== '';
                    })
                    ->where('flash.success', null)
                    ->where('flash.error', null)
                    ->where('flash.info', 'Front desk closes at 10:00 PM.');
            });

        $this->assertNotNull($firstId);
        $this->assertNotNull($secondId);
        $this->assertNotSame($firstId, $secondId);
    }

    public function test_cookie_session_logout_preserves_signed_out_flash_toast_for_guest_login_page(): void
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

        $loginPage = $this->withServerVariables($proxyServer)->get('http://gymbro-ph.vercel.app/login');
        $loginPage->assertOk();
        $inertiaVersion = (string) ($loginPage->viewData('page')['version'] ?? '');
        $guestCookies = $this->collectResponseCookies($loginPage->headers->getCookies());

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
        $authCookies = array_merge($guestCookies, $this->collectResponseCookies($loginResponse->headers->getCookies()));

        $this->resetSessionState();

        $logoutResponse = $this->withServerVariables($proxyServer)
            ->withCredentials()
            ->withUnencryptedCookies($authCookies)
            ->post('http://gymbro-ph.vercel.app/logout');
        $logoutResponse->assertStatus(302);
        $this->assertSame('https://gymbro-ph.vercel.app/login', $logoutResponse->headers->get('Location'));

        $afterLogoutCookie = $this->findResponseCookie($logoutResponse->headers->getCookies(), $cookieName);
        $this->assertNotNull($afterLogoutCookie);
        $this->assertSame(0, $afterLogoutCookie->getExpiresTime(), 'Post-logout guest session cookie should stay session-only so the logout toast survives the redirect');

        $postLogoutCookies = array_merge($authCookies, $this->collectResponseCookies($logoutResponse->headers->getCookies()));
        $this->resetSessionState();

        $this->withServerVariables($proxyServer)
            ->withUnencryptedCookies($postLogoutCookies)
            ->withHeaders([
                'X-Inertia' => 'true',
                'X-Inertia-Version' => $inertiaVersion,
            ])
            ->get('http://gymbro-ph.vercel.app/login')
            ->assertOk()
            ->assertJsonPath('component', 'Auth/Login')
            ->assertJsonPath('props.auth.user', null)
            ->assertJsonPath('props.flash.success', 'You have been signed out.');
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
            ->assertJsonPath('props.cart_count', 0);

        $this->assertSame(0, DB::table('sessions')->count());
    }

    public function test_pgsql_connection_config_uses_neon_octane_safe_pdo_options(): void
    {
        $config = require base_path('config/database.php');
        $options = $config['connections']['pgsql']['options'] ?? [];

        $this->assertArrayHasKey(\PDO::ATTR_PERSISTENT, $options);
        $this->assertFalse($options[\PDO::ATTR_PERSISTENT]);
        $this->assertTrue($options[\PDO::ATTR_EMULATE_PREPARES] ?? false);
        $this->assertSame(5, $options[\PDO::ATTR_TIMEOUT] ?? null);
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
