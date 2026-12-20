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

Secara default aplikasi berjalan di port **8080** (`http://IP_VPS:8080`).
- Jika ingin langsung di port **80**:
  ```bash
  APP_PORT=80 docker compose up -d --build
  ```
- Cek status & healthcheck:
  ```bash
  docker compose ps
  curl -I http://127.0.0.1:8080/healthz
  ```

### 3. Pasang Domain & HTTPS (Nginx Reverse Proxy + Certbot)
Jika memakai domain sendiri (mis. `atlaspedia.domainmu.com`), arahkan DNS **A Record** domain ke IP VPS, lalu pasang Nginx + Certbot di host VPS:

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
sudo tee /etc/nginx/sites-available/atlaspedia > /dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name atlaspedia.domainmu.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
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
sudo certbot --nginx -d atlaspedia.domainmu.com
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
sudo sed -i 's|server_name _;|server_name atlaspedia.domainmu.com;|' /etc/nginx/sites-available/atlaspedia
sudo sed -i 's|root /usr/share/nginx/html;|root /var/www/atlaspedia;|' /etc/nginx/sites-available/atlaspedia

sudo ln -sf /etc/nginx/sites-available/atlaspedia /etc/nginx/sites-enabled/atlaspedia
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Aktifkan HTTPS:
```bash
sudo certbot --nginx -d atlaspedia.domainmu.com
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
# Jika akses langsung ke port 8080 tanpa reverse proxy:
# sudo ufw allow 8080/tcp
sudo ufw status
```

---

## Penting: Konfigurasi Domain Firebase (Login Google & Forum)

Karena proyek ini memakai `firebase-applet-config.json` (project `round-era-c7jcg`) dengan **Google Sign-In (`signInWithPopup`)**:
1. Buka **Firebase Console** → proyek yang dipakai → **Authentication** → **Settings** → **Authorized domains**.
2. Tambahkan domain (atau IP publik VPS jika belum pakai domain) tempat website di-host, misalnya `atlaspedia.domainmu.com`.
3. Jika domain belum ditambahkan, tombol login Google akan gagal dengan error `auth/unauthorized-domain`.
4. `nginx.conf` sudah disetel dengan `Cross-Origin-Opener-Policy: same-origin-allow-popups` agar popup login Google tidak diblokir browser.

---

## Troubleshooting Cepat

| Masalah | Solusi |
|---|---|
| Container tidak jalan / unhealthy | Cek `docker compose logs -f atlaspedia` |
| Port 8080 sudah terpakai | Jalankan dengan port lain: `APP_PORT=8081 docker compose up -d --build` |
| Gambar game / peta tidak muncul | Pastikan folder `/src/assets/images/` ada di dalam `dist/` dan tidak terblokir aturan Nginx |
| Login Google gagal (`auth/unauthorized-domain`) | Tambahkan domain/IP VPS ke Firebase Console → Authorized domains |
| Update web tidak muncul di browser | Hard refresh (`Ctrl+Shift+R`); `index.html` sudah diset `no-cache` di `nginx.conf` |
