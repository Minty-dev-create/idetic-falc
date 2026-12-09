
FROM dunglas/frankenphp:1-php8.4-bookworm
RUN setcap -r /usr/local/bin/frankenphp \
    && chmod 755 /usr/local/bin/frankenphp \
    && ls -l /usr/local/bin/frankenphp \
    && getcap /usr/local/bin/frankenphp
WORKDIR /app

# Installer les extensions PHP utiles à Symfony
RUN install-php-extensions intl opcache zip

# Installer Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copier les fichiers de dépendances
COPY composer.json composer.lock ./

# Installer les dépendances sans lancer les scripts Symfony prématurément
ENV APP_ENV=prod
ENV APP_DEBUG=0
ENV COMPOSER_ALLOW_SUPERUSER=1

RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts \
    --no-progress

# Copier le reste du projet
COPY . .

# Générer l'autoloader et exécuter les scripts Symfony
RUN composer dump-autoload --no-dev --optimize

COPY Caddyfile /etc/frankenphp/Caddyfile

CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
