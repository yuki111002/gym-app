# GymBro — Laravel 13 Application

Full-stack Laravel 13 (PHP 8.4) application with an Inertia.js + React 19 + TypeScript + Tailwind CSS v4 frontend, Neon PostgreSQL database, and FrankenPHP container deployment on Vercel.

## Project Layout

- `bootstrap/app.php` — Application routing, trusted proxies (`*`), Inertia middleware, and role alias.
- `routes/web.php` & `routes/api.php` — Web and API route definitions.
- `app/Http/Controllers/` — Resource controllers for auth, dashboards, packages, subscriptions, QR attendance, storefront, cart, orders, and personnel console.
- `app/Http/Middleware/` — `HandleInertiaRequests` and `EnsureRole`.
- `app/Http/Requests/` — Form request validation (`LoginRequest`, `RegisterRequest`).
- `app/Models/` — Eloquent models (`User`, `Product`, `ServicePackage`, `Subscription`, `Order`, `OrderItem`, `AttendanceLog`).
- `app/Services/` — `AttendanceTokenService` (daily rotating UTC HMAC-SHA256 QR token) and `CartService`.
- `database/migrations/`, `database/factories/`, `database/seeders/` — Schema migrations, factories, and idempotent seeders.
- `resources/views/app.blade.php` & `resources/js/pages/` — Blade root template and Inertia React 19 pages.
- `tests/Feature/` & `tests/Unit/` — PHPUnit test suite running against in-memory SQLite.

## Commands

- **Verification gate:** `npm run verify` (`tsc --noEmit`, `npm run build`, `php artisan test`)
- **Backend tests:** `php artisan test`
- **Frontend lint/format:** `npm run check` / `npm run check:fix`
- **Local dev:** `npm run dev` (starts `php artisan serve`, `php artisan queue:listen`, and Vite)
