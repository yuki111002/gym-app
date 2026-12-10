# GymBro

Gym management and storefront web application built with **Laravel 13 (PHP 8.4)**, **Inertia.js**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, deployed via **FrankenPHP** on Vercel Container Runtime with **Neon PostgreSQL**.

## Features

- Role-based member and personnel portals (`/dashboard`, `/personnel/dashboard`)
- Membership and 1-on-1 coaching package requests with front-desk approval workflow
- Daily rotating UTC HMAC-SHA256 QR attendance check-in with camera scanner and manual code fallback
- Public storefront, member pickup cart, atomic stock-locking checkout, and front-desk order & inventory management

## Local Development

```bash
composer install
npm ci
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run dev
```

## Verification

```bash
npm run verify
```
