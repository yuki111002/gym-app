FROM node:22-slim AS frontend
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY tsconfig*.json vite.config.* ./
COPY resources/ ./resources/
COPY public/ ./public/
RUN npm run build

FROM dunglas/frankenphp:1-php8.4-bookworm
WORKDIR /app

RUN install-php-extensions pdo_pgsql pgsql opcache pcntl intl zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ENV APP_ENV=production \
    APP_DEBUG=false \
    DB_CONNECTION=pgsql \
    SESSION_DRIVER=database \
    CACHE_STORE=database \
    LOG_CHANNEL=stderr \
    INERTIA_SSR_ENABLED=false \
    PORT=8000

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-progress --no-scripts --optimize-autoloader

COPY app/ ./app/
COPY bootstrap/ ./bootstrap/
COPY config/ ./config/
COPY database/ ./database/
COPY public/ ./public/
COPY resources/ ./resources/
COPY routes/ ./routes/
COPY storage/ ./storage/
COPY artisan ./artisan
COPY --from=frontend /app/public/build ./public/build

RUN composer dump-autoload --optimize --no-dev --no-interaction \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache \
    && php artisan package:discover --ansi

EXPOSE 8000

CMD ["sh", "-c", "php artisan app:sync-ephemeral-tables && php artisan config:cache && php artisan route:cache && php artisan view:cache && exec frankenphp php-server --listen 0.0.0.0:${PORT:-8000} --root public/"]
