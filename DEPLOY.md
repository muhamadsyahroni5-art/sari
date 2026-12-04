# Panduan Deploy SARI ke Production (Ubuntu + Nginx + PHP 8.5 + MySQL)

## 1. Prasyarat — Install System Dependencies

```bash
sudo apt update && sudo apt upgrade -y

# Install Nginx, PHP 8.5, MySQL, Redis, Supervisor
sudo apt install -y nginx mysql-server redis-server supervisor \
    php8.5-fpm php8.5-cli php8.5-mysql php8.5-xml php8.5-mbstring \
    php8.5-curl php8.5-zip php8.5-bcmath php8.5-gd php8.5-intl \
    php8.5-imagick php8.5-redis \
    composer git unzip curl

# Install Node.js 22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

> **Catatan:** Jika PHP 8.5 belum tersedia di repo default, tambahkan repo ondrej/php:
> ```bash
> sudo add-apt-repository -y ppa:ondrej/php
> sudo apt update
> ```

---

## 2. Siapkan Data Directory di `/data/sari-data/`

Semua file upload (arsip digital, surat, foto, lampiran disposisi, backup) akan disimpan di partisi data terpisah.

```bash
# Buat direktori data
sudo mkdir -p /data/sari-data

# Buat subdirektori sesuai struktur storage Laravel
sudo mkdir -p /data/sari-data/private
sudo mkdir -p /data/sari-data/public

# Set permission — www-data sebagai pemilik
sudo chown -R www-data:www-data /data/sari-data
sudo chmod -R 775 /data/sari-data
```

---

## 3. Clone Aplikasi

```bash
sudo mkdir -p /var/www/sari
sudo chown -R $USER:$USER /var/www/sari

git clone https://github.com/your-repo/sari.git /var/www/sari
cd /var/www/sari
```

---

## 4. Install Dependencies

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
```

---

## 5. Environment Configuration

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

---

## 6. Symlink Storage ke `/data/sari-data/`

Ini adalah langkah kunci — semua file upload akan tersimpan di `/data/sari-data/`, bukan di dalam folder project.

```bash
# Hapus direktori storage/app bawaan
rm -rf storage/app

# Buat symlink: storage/app -> /data/sari-data/
ln -s /data/sari-data storage/app

# Buat symlink public: public/storage -> storage/app/public -> /data/sari-data/public/
php artisan storage:link
```

Struktur hasilnya:

```
storage/app -> /data/sari-data/      (symlink)
├── private/                          (/data/sari-data/private/)
│   ├── archives/
│   ├── incoming-letters/
│   ├── outgoing-letters/
│   └── reports/
└── public/                           (/data/sari-data/public/)
    ├── borrows/
    ├── photos/
    ├── dispositions/
    ├── uploads/settings/
    └── guarded-reports/

public/storage -> storage/app/public  (symlink)
```

> **Penting:** yang di-symlink adalah `storage/app`, **bukan** folder `storage`.
> `ln -s /data/sari-data storage` salah — akibatnya `storage/app/public` menjadi
> `/data/sari-data/app/public` (tidak ada) dan file upload tidak terbaca.

### Verifikasi symlink

```bash
readlink -f /var/www/sari/storage/app      # harus: /data/sari-data
readlink -f /var/www/sari/public/storage   # harus: /data/sari-data/public
php artisan tinker --execute 'echo Storage::disk("public")->path("");'
curl -I https://arsip.kemenaglebak.com/storage/uploads/settings/app_logo.webp  # harus 200
```

### Jika symlink rusak setelah deploy ulang

Deploy yang menimpa folder project akan menghapus symlink `storage/app`.
Pastikan `storage/app` hanya symlink (bukan folder berisi data), lalu buat ulang:

```bash
cd /var/www/sari
rm -rf storage/app
ln -s /data/sari-data storage/app
php artisan storage:link
sudo chown -R www-data:www-data storage /data/sari-data
sudo chmod -R 775 storage /data/sari-data
```

---

## 7. Database

```bash
sudo mysql

CREATE DATABASE sari CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sari_user'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON sari.* TO 'sari_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

php artisan migrate --seed
```

---

## 8. Permission

```bash
# Pastikan www-data bisa nulis ke storage & bootstrap
sudo chown -R www-data:www-data /var/www/sari/storage \
    /var/www/sari/bootstrap/cache \
    /data/sari-data

sudo chmod -R 775 /var/www/sari/storage \
    /var/www/sari/bootstrap/cache \
    /data/sari-data
```

---

## 9. Nginx Configuration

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

    # SSL — ganti dengan sertifikat real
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

    # Upload limit — sesuaikan dengan kebutuhan
    client_max_body_size 50M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # Cache static assets — 1 tahun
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
# Aktifkan site
sudo ln -s /etc/nginx/sites-available/sari /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test & reload
sudo nginx -t && sudo systemctl reload nginx
```

---

## 10. Redis & Queue Worker

```bash
sudo systemctl enable --now redis-server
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

---

## 11. Scheduler (Cron)

```bash
sudo crontab -u www-data -e
```
atau

```bash
sudo crontab -e
```


Tambah baris ini:

```
* * * * * php /var/www/sari/artisan schedule:run >> /dev/null 2>&1
```

---

## 12. Optimization

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

> **Catatan:** Jika ada error setelah `config:cache`, edit `.env` dan pastikan semua nilai sudah benar, lalu jalankan `php artisan config:clear` dan `php artisan config:cache` lagi.

---

## 13. SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d arsip.kemenaglebak.com
```

Sertifikat akan diperpanjang otomatis via cron/systemd timer.

---

## 14. Firewall

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

---

## 15. Verifikasi

```bash
# Cek PHP
php -v

# Cek Nginx
sudo nginx -t
curl -I https://arsip.kemenaglebak.com

# Cek symlink storage
readlink -f /var/www/sari/storage/app      # harus: /data/sari-data
readlink -f /var/www/sari/public/storage   # harus: /data/sari-data/public
ls -la /var/www/sari/storage

# Cek Queue Worker
sudo supervisorctl status

# Cek Redis
redis-cli ping  # harus jawab PONG

# Cek Log
tail -f /var/www/sari/storage/logs/laravel-$(date +%Y-%m-%d).log
```

---

## Troubleshooting

### Storage tidak bisa ditulis (permission denied)

```bash
sudo chown -R www-data:www-data /data/sari-data /var/www/sari/storage
sudo chmod -R 775 /data/sari-data /var/www/sari/storage
```

### Upload file terlalu besar

Sesuaikan di tiga tempat:
1. Nginx: `client_max_body_size` di konfigurasi di atas
2. PHP: `upload_max_filesize` dan `post_max_size` di `/etc/php/8.5/fpm/php.ini`
3. Laravel: sudah diatur di `config/app.php` (default 20M)

### Error "Unable to locate file in Vite manifest"

```bash
npm ci && npm run build
```

### Error 502 Bad Gateway

Cek PHP-FPM:

```bash
sudo systemctl status php8.5-fpm
sudo tail -f /var/log/php8.5-fpm.log
```
