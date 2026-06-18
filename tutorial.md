# Panduan Deploy SIADI ke Ubuntu Server

> **Persyaratan**: Ubuntu 22.04+, Nginx, PHP 8.2+, MySQL 8.0+, Node.js 22+, Composer 2, Git.

---

## 1. Persiapan Server

### 1.1 Update & Paket Dasar

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mysql-server git unzip curl supervisor
```

### 1.2 Install PHP 8.2+ & Ekstensi

```bash
sudo apt install -y php8.3-fpm php8.3-cli php8.3-common php8.3-mysql \
    php8.3-xml php8.3-mbstring php8.3-curl php8.3-zip php8.3-bcmath \
    php8.3-gd php8.3-intl php8.3-tokenizer
```

### 1.3 Install Composer

```bash
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
php composer-setup.php --install-dir=/usr/local/bin --filename=composer
php -r "unlink('composer-setup.php');"
```

### 1.4 Install Node.js 22

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

---

## 2. Database MySQL

```bash
sudo mysql
```

```sql
CREATE DATABASE siadi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'siadi'@'localhost' IDENTIFIED BY 'P4ssword!Ku4t';
GRANT ALL PRIVILEGES ON siadi.* TO 'siadi'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

> **Catatan**: Ganti `P4ssword!Ku4t` dengan password kuat.

---

## 3. Clone Project

```bash
sudo mkdir -p /var/www
sudo chown -R $USER:$USER /var/www
cd /var/www
git clone <url-repo> siadi
cd siadi
```

---

## 4. Konfigurasi Lingkungan

```bash
cp .env.example .env
```

Edit `.env`:

```ini
APP_NAME=SIADI
APP_ENV=production
APP_DEBUG=false
APP_URL=https://arsip.domain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=siadi
DB_USERNAME=siadi
DB_PASSWORD=P4ssword!Ku4t

FILESYSTEM_DISK=public
```

> **Catatan**: Jika pakai SQLite, ubah `DB_CONNECTION=sqlite` dan hapus `DB_DATABASE`. Hapus atau komen `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`.

Generate key:

```bash
php artisan key:generate
```

---

## 5. Install Dependensi

```bash
composer install --no-interaction --prefer-dist --optimize-autoloader
npm ci
npm run build
```

---

## 6. Storage Link & Direktori

```bash
php artisan storage:link
chmod -R 775 storage bootstrap/cache
```

---

## 7. Migrasi & Seeder

```bash
php artisan migrate --seed
```

Seeder akan membuat:
- Role & user default
- Data pengaturan (termasuk logo, favicon, identitas instansi)
- Dummy data (jika ada)

> **User default**: cek file `database/seeders/DatabaseSeeder.php` untuk kredensial login.

---

## 8. Nginx Virtual Host

Buat file `/etc/nginx/sites-available/siadi`:

```nginx
server {
    listen 80;
    server_name arsip.domain.com;
    root /var/www/siadi/public;

    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known) {
        deny all;
    }

    location ~ /storage/ {
        try_files $uri $uri/ =404;
    }
}
```

Aktifkan:

```bash
sudo ln -sf /etc/nginx/sites-available/siadi /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 8.1 HTTPS (Let's Encrypt / SSL)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d arsip.domain.com
```

---

## 9. Queue Worker (Supervisor)

Buat file `/etc/supervisor/conf.d/siadi-worker.conf`:

```ini
[program:siadi-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/siadi/artisan queue:work --sleep=3 --tries=1 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/siadi/storage/logs/queue-worker.log
stopwaitsecs=3600
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start siadi-worker:*
```

---

## 10. Scheduler (Cron)

```bash
crontab -e
```

Tambahkan:

```
* * * * * cd /var/www/siadi && php artisan schedule:run >> /dev/null 2>&1
```

---

## 11. Optimasi Production

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## 12. Permission Final

```bash
sudo chown -R www-data:www-data /var/www/siadi/storage
sudo chown -R www-data:www-data /var/www/siadi/bootstrap/cache
sudo chmod -R 775 /var/www/siadi/storage
sudo chmod -R 775 /var/www/siadi/bootstrap/cache
```

---

## 13. Troubleshooting

| Masalah | Solusi |
|---------|--------|
| **Storage image 404** | `php artisan storage:link` — pastikan symlink `public/storage` → `storage/app/public` |
| **500 error** | Cek `storage/logs/laravel.log`. Jalankan `php artisan optimize:clear` |
| **Permission denied** | Set `chmod -R 775 storage bootstrap/cache` dan `chown -R www-data` |
| **Vite manifest error** | Jalankan `npm run build` |
| **SQLite writable error** | `chmod 775 database/` dan `touch database/database.sqlite` |
| **Route not found** | `php artisan route:cache` atau `php artisan route:clear` |
| **Queue tidak jalan** | `sudo supervisorctl status` — pastikan status `RUNNING` |
| **Composer out of memory** | `COMPOSER_MEMORY_LIMIT=-1 composer install` |

---

## 14. Update Deploy

```bash
cd /var/www/siadi
git pull origin main
composer install --no-interaction --prefer-dist --optimize-autoloader
npm ci --omit=dev
npm run build
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
sudo supervisorctl restart siadi-worker:*
```

---

## 15. Arsitektur

```
/var/www/siadi/
├── app/              # Kode backend (Controllers, Models, Services)
├── bootstrap/        # Bootstrap aplikasi & cache
├── config/           # Konfigurasi (app, database, filesystems, dll)
├── database/         # Migrasi, seeder, factory
├── public/           # Document root & Vite build assets
│   ├── build/        # Hasil build Vite (CSS, JS bundles)
│   └── storage/      # Symlink ke storage/app/public
├── resources/
│   ├── js/           # React + Inertia components
│   └── views/        # Blade views (exports PDF, app layout)
├── routes/           # Route definitions (web, api, console)
├── storage/
│   ├── app/
│   │   ├── private/  # Backup database
│   │   └── public/   # Upload logo, favicon, file arsip
│   └── logs/         # Log aplikasi
├── vendor/           # Composer dependencies
└── node_modules/     # NPM dependencies
```
