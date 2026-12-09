FROM dunglas/frankenphp:1-php8.4-bookworm

RUN setcap -r /usr/local/bin/frankenphp

WORKDIR /app

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . .

ENV APP_ENV=prod
ENV APP_DEBUG=0

RUN composer install -vvv \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-progress

COPY Caddyfile /etc/frankenphp/Caddyfile

CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
