# Panduan Deploy SARI ke Production (Ubuntu 24.04)

## 1. Prasyarat

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Nginx, PHP 8.2, MySQL, Redis, Composer, Node.js
sudo apt install -y nginx mysql-server redis-server \
    php8.2-fpm php8.2-cli php8.2-mysql php8.2-xml php8.2-mbstring \
    php8.2-curl php8.2-zip php8.2-bcmath php8.2-gd php8.2-intl \
    php8.2-imagick php8.2-redis \
    composer git unzip curl

# Install Node.js 22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

## 2. Clone & Persiapan Aplikasi

```bash
# Buat folder
sudo mkdir -p /var/www/sari
sudo chown -R $USER:$USER /var/www/sari

# Clone (ganti URL sesuai repo)
git clone https://github.com/your-repo/sari.git /var/www/sari
cd /var/www/sari

# Install dependencies
composer install --no-dev --optimize-autoloader
npm ci && npm run build
```

## 3. Environment

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env`:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://arsip.kemenaglebak.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sari
DB_USERNAME=sari_user
DB_PASSWORD=strong_password_here

SESSION_DRIVER=redis
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

CACHE_STORE=redis
QUEUE_CONNECTION=redis

LOG_CHANNEL=stack
LOG_STACK=daily
LOG_LEVEL=error

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@kemenaglebak.com
MAIL_FROM_NAME="${APP_NAME}"

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379
```

## 4. Database

```bash
sudo mysql

CREATE DATABASE sari CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sari_user'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON sari.* TO 'sari_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Migrasi & seeder
php artisan migrate --seed
```

## 5. Storage Link & Permission

```bash
php artisan storage:link

# Permission — web server butuh akses
sudo chown -R www-data:www-data storage bootstrap/cache public/storage
sudo chmod -R 775 storage bootstrap/cache public/storage
```

## 6. Nginx

Buat `/etc/nginx/sites-available/sari`:

```nginx
server {
    listen 80;
    server_name arsip.kemenaglebak.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name arsip.kemenaglebak.com;

    root /var/www/sari/public;
    index index.php;

    # SSL — ganti dgn sertifikat real
    ssl_certificate     /etc/ssl/certs/arsip.kemenaglebak.com.pem;
    ssl_certificate_key /etc/ssl/private/arsip.kemenaglebak.com.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript image/svg+xml;
    gzip_min_length 256;

    # Upload limit
    client_max_body_size 20M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff2?)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny .env & hidden files
    location ~ /\. {
        deny all;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/sari /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 7. Redis & Queue Worker

```bash
# Pastiin Redis jalan
sudo systemctl enable --now redis-server

# Buat supervisor buat queue worker
sudo apt install -y supervisor
```

Buat `/etc/supervisor/conf.d/sari-worker.conf`:

```ini
[program:sari-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/sari/artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/sari/storage/logs/worker.log
stopwaitsecs=3600
```

```bash
sudo supervisorctl reread && sudo supervisorctl update && sudo supervisorctl start all
```

## 8. Scheduler (Cron)

```bash
# Tambahin ke crontab www-data
sudo crontab -u www-data -e
```

Tambahin baris ini:

```
* * * * * php /var/www/sari/artisan schedule:run >> /dev/null 2>&1
```

## 9. Optimization

```bash
# Cache config, route, view
php artisan config:cache
php artisan route:cache
php artisan view:cache

# OpCache (PHP 8.2) — otomatis aktif
```

## 10. SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d arsip.kemenaglebak.com
```

## 11. Firewall

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

## 12. Verifikasi

```bash
# Cek PHP
php -v

# Cek Nginx
sudo nginx -t
curl -I https://arsip.kemenaglebak.com

# Cek Queue Worker
sudo supervisorctl status

# Cek Redis
redis-cli ping  # harus jawab PONG

# Cek Log
tail -f /var/www/sari/storage/logs/laravel-$(date +%Y-%m-%d).log
```
