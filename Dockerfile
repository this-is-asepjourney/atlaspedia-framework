# syntax=docker/dockerfile:1

# Stage 1: Build static bundle dengan Node.js 22
FROM node:22-alpine AS builder
WORKDIR /app

# Install dependencies berdasarkan package-lock.json
COPY package.json package-lock.json ./
RUN npm ci

# Salin source code & konfigurasi build (termasuk firebase-applet-config.json)
COPY . .

# Build aplikasi ke folder /app/dist
RUN npm run build

# Stage 2: Serve static files dengan Nginx ringan
FROM nginx:1.27-alpine AS runner

# Hapus config default dan pasang config produksi
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Salin hasil build (termasuk dist/src/assets/images)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz > /dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
