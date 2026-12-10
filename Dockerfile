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

RUN install-php-extensions pdo_pgsql pgsql opcache pcntl intl zip \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && printf '%s\n' \
        'opcache.enable=1' \
        'opcache.enable_cli=1' \
        'opcache.memory_consumption=256' \
        'opcache.interned_strings_buffer=16' \
        'opcache.max_accelerated_files=20000' \
        'opcache.validate_timestamps=0' \
        'opcache.revalidate_freq=0' \
        'opcache.jit=tracing' \
        'opcache.jit_buffer_size=64M' \
        > /usr/local/etc/php/conf.d/zz-opcache.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ENV APP_ENV=production \
    APP_DEBUG=false \
    DB_CONNECTION=pgsql \
    DB_PERSISTENT=true \
    OCTANE_SERVER=frankenphp \
    SESSION_DRIVER=cookie \
    SESSION_EXPIRE_ON_CLOSE=true \
    CACHE_STORE=file \
    BCRYPT_ROUNDS=10 \
    LOG_CHANNEL=stderr \
    INERTIA_SSR_ENABLED=false \
    PORT=8000

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-progress --no-scripts --classmap-authoritative

COPY Caddyfile ./Caddyfile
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

RUN composer dump-autoload --classmap-authoritative --no-dev --no-interaction \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover --ansi \
    && php artisan route:cache \
    && php artisan view:cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 8000

CMD ["sh", "-c", "exec frankenphp run --config /app/Caddyfile"]
