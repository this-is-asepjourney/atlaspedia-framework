# Panduan Deploy AtlasPedia ke VPS Linux

Aplikasi ini adalah SPA statis (**React 19 + Vite + TypeScript + Tailwind CSS v4**) dengan koneksi klien ke **Firebase Auth & Firestore** (menggunakan `firebase-applet-config.json`). Tidak perlu server backend Node.js/Express untuk menjalankannya.

> **Catatan aset gambar:** `vite.config.ts` otomatis menyalin `src/assets/` ke `dist/src/assets/`. Pastikan seluruh isi folder `dist/` ikut diserve oleh Nginx (sudah ditangani oleh `Dockerfile` dan `nginx.conf`).

---

## Opsi A: Deploy dengan Docker Compose (Direkomendasikan)

### 1. Siapkan Docker di VPS (Ubuntu/Debian)
Jika Docker belum terpasang:
```bash
sudo apt update && sudo apt install -y ca-certificates curl git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
# Logout & login SSH kembali agar grup docker aktif
```

### 2. Clone Repository & Jalankan Container
```bash
git clone https://github.com/this-is-asepjourney/atlaspedia-framework.git
cd atlaspedia-framework
docker compose up -d --build
```

Secara default aplikasi berjalan di port **3105** (`http://IP_VPS:3105`).
- Jika ingin langsung di port **80**:
  ```bash
  APP_PORT=80 docker compose up -d --build
  ```
- Cek status & healthcheck:
  ```bash
  docker compose ps
  curl -I http://127.0.0.1:3105/healthz
  ```

### 3. Pasang Domain & HTTPS (`atlaspedia.homelabfa.online`)

#### Skenario 3A: Menggunakan `homelab_router` (Nginx Docker di port 80/443)
Karena port `80` dan `443` sudah dipakai container `homelab_router`, tambahkan blok server berikut ke konfigurasi Nginx milik `homelab_router` (sesuaikan path sertifikat SSL yang dipakai di homelab Anda):

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name atlaspedia.homelabfa.online;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name atlaspedia.homelabfa.online;

    # Sesuaikan dengan path sertifikat wildcard/domain homelabfa.online Anda
    ssl_certificate     /etc/nginx/certs/homelabfa.online.crt;
    ssl_certificate_key /etc/nginx/certs/homelabfa.online.key;

    location / {
        proxy_pass http://192.168.25.105:3105;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

> Jika `homelab_router` dan `atlaspedia-web` berada di satu Docker network, `proxy_pass` bisa diganti menjadi `http://atlaspedia-web:80;`.

Pastikan juga DNS `atlaspedia.homelabfa.online` mengarah ke IP server (`192.168.25.105` di CoreDNS `homelab_dns`, atau IP publik/tunnel jika diakses dari luar jaringan). Lalu reload router:
```bash
docker exec homelab_router nginx -t && docker exec homelab_router nginx -s reload
```

#### Skenario 3B: Nginx Host + Certbot (tanpa `homelab_router`)
Jika memakai Nginx langsung di host VPS, arahkan DNS **A Record** `atlaspedia.homelabfa.online` ke IP VPS, lalu pasang Nginx + Certbot:

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
sudo tee /etc/nginx/sites-available/atlaspedia > /dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name atlaspedia.homelabfa.online;

    location / {
        proxy_pass http://127.0.0.1:3105;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/atlaspedia /etc/nginx/sites-enabled/atlaspedia
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d atlaspedia.homelabfa.online
```

### 4. Cara Update / Redeploy (Docker)
```bash
cd atlaspedia-framework
git pull
docker compose up -d --build
```

---

## Opsi B: Deploy Tanpa Docker (Nginx Langsung di VPS)

### 1. Pasang Node.js 22 & Nginx
```bash
sudo apt update && sudo apt install -y curl git nginx certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v # pastikan >= 22.12
```

### 2. Clone & Build Aplikasi
```bash
git clone https://github.com/this-is-asepjourney/atlaspedia-framework.git
cd atlaspedia-framework
npm ci
npm run build
```

### 3. Salin Hasil Build ke Folder Web & Konfigurasi Nginx
```bash
sudo mkdir -p /var/www/atlaspedia
sudo cp -r dist/* /var/www/atlaspedia/
sudo chown -R www-data:www-data /var/www/atlaspedia

sudo cp nginx.conf /etc/nginx/sites-available/atlaspedia
# Sesuaikan server_name dan root menjadi /var/www/atlaspedia
sudo sed -i 's|server_name atlaspedia.homelabfa.online localhost 127.0.0.1;|server_name atlaspedia.homelabfa.online;|' /etc/nginx/sites-available/atlaspedia
sudo sed -i 's|root /usr/share/nginx/html;|root /var/www/atlaspedia;|' /etc/nginx/sites-available/atlaspedia

sudo ln -sf /etc/nginx/sites-available/atlaspedia /etc/nginx/sites-enabled/atlaspedia
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Aktifkan HTTPS:
```bash
sudo certbot --nginx -d atlaspedia.homelabfa.online
```

### 4. Cara Update / Redeploy (Non-Docker)
```bash
cd atlaspedia-framework
git pull
npm ci
npm run build
sudo rm -rf /var/www/atlaspedia/*
sudo cp -r dist/* /var/www/atlaspedia/
sudo chown -R www-data:www-data /var/www/atlaspedia
```

---

## Firewall (UFW)
Jika UFW aktif di VPS, izinkan SSH, HTTP, dan HTTPS:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
# Jika akses langsung ke port 3105 tanpa reverse proxy:
# sudo ufw allow 3105/tcp
sudo ufw status
```

---

## Penting: Konfigurasi Domain Firebase (Login Google & Forum)

Karena proyek ini memakai `firebase-applet-config.json` (project `round-era-c7jcg`) dengan **Google Sign-In (`signInWithPopup`)**:
1. Buka **Firebase Console** → proyek yang dipakai → **Authentication** → **Settings** → **Authorized domains**.
2. Tambahkan domain `atlaspedia.homelabfa.online` (dan IP publik VPS jika perlu diakses langsung) di daftar **Authorized domains**.
3. Jika domain belum ditambahkan, tombol login Google akan gagal dengan error `auth/unauthorized-domain`.
4. `nginx.conf` sudah disetel dengan `Cross-Origin-Opener-Policy: same-origin-allow-popups` agar popup login Google tidak diblokir browser.

---

## Troubleshooting Cepat

| Masalah | Solusi |
|---|---|
| Container tidak jalan / unhealthy | Cek `docker compose logs -f atlaspedia` |
| Port 3105 sudah terpakai | Jalankan dengan port lain: `APP_PORT=3106 docker compose up -d --build` |
| Gambar game / peta tidak muncul | Pastikan folder `/src/assets/images/` ada di dalam `dist/` dan tidak terblokir aturan Nginx |
| Login Google gagal (`auth/unauthorized-domain`) | Tambahkan domain/IP VPS ke Firebase Console → Authorized domains |
| Update web tidak muncul di browser | Hard refresh (`Ctrl+Shift+R`); `index.html` sudah diset `no-cache` di `nginx.conf` |
