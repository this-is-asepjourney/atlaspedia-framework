# AtlasPedia Framework — Portal Panduan Game & Forum Komunitas

Proyek ini disusun sebagai framework **React 19 + TypeScript + Vite + Tailwind CSS v4 + Firebase Firestore/Auth** yang modular dan siap diperluas untuk menampung banyak paket game.

## Struktur Folder

```text
atlaspedia-framework/
├── index.html                  # Entry HTML, metadata SEO, Google Fonts, bootstrap dark mode
├── package.json                # Daftar dependensi & skrip npm
├── tsconfig.json               # Konfigurasi TypeScript
├── vite.config.ts              # Konfigurasi Vite & penyalinan aset gambar
├── .env.example                # Contoh variabel lingkungan
├── firebase-blueprint.json     # Skema IR koleksi Firestore
├── firestore.rules             # Aturan keamanan Firestore
└── src/
    ├── main.tsx                # Bootstrap React
    ├── App.tsx                 # Shell aplikasi, routing tampilan, auth, bookmark, pencarian global
    ├── index.css               # Tailwind CSS v4 (@custom-variant dark) & token tipografi
    ├── firebase.ts             # Inisialisasi Firebase Auth & Firestore + error handler
    ├── types/
    │   └── game.ts             # Tipe TypeScript untuk Paket Game, Panduan, Counter, Peta, Resep, Forum
    ├── data/
    │   ├── games.ts            # Katalog data 8 paket game (mudah ditambah game baru)
    │   └── forumSeed.ts        # Data contoh awal diskusi & balasan forum
    ├── services/
    │   └── forumService.ts     # Operasi Firestore (forum_posts, replies, likes, bookmarks)
    ├── utils/
    │   ├── calculators.ts      # Logika murni kalkulator damage/DPS & profit farming RPG
    │   ├── calculators.test.ts # Unit test kalkulator (node:test)
    │   ├── search.ts           # Indeks pencarian cepat lintas game, panduan, resep, peta, forum
    │   └── search.test.ts      # Unit test pencarian global (node:test)
    ├── components/
    │   ├── Header.tsx                # Navigasi utama 3 zona + tombol dark/light mode & akun
    │   ├── CatalogView.tsx           # Halaman utama pemilihan paket game & pencarian cepat
    │   ├── GamePackView.tsx          # Halaman detail paket game dengan tab fitur kontekstual
    │   ├── GlobalSearchModal.tsx     # Modal pencarian detail (Ctrl+K / Cmd+K)
    │   ├── GameArtwork.tsx           # Renderer gambar tahan gagal + ilustrasi SVG cadangan
    │   ├── CountersPanel.tsx         # Matriks counter & kelemahan game aksi
    │   ├── DamageCalculatorPanel.tsx # Kalkulator damage, crit, resistansi, DPS & TTK
    │   ├── FarmingCalculatorPanel.tsx# Kalkulator profit bersih & efisiensi energi farming RPG
    │   ├── InteractiveMapPanel.tsx   # Peta interaktif open world dengan zoom, filter & marker
    │   ├── RecipesPanel.tsx          # Daftar resep crafting dengan checklist bahan (localStorage)
    │   ├── ForumView.tsx             # Forum diskusi komunitas & balasan (Firestore)
    │   ├── TipsView.tsx              # Kumpulan tips & trik terbaru
    │   └── SavedView.tsx             # Daftar bookmark paket & panduan tersimpan
    └── assets/
        └── images/             # Aset ilustrasi sampul game & peta dunia
```

## Cara Menjalankan di Komputer Lokal

1. Ekstrak arsip proyek (`atlaspedia-framework.zip`).
2. Pastikan **Node.js 20+** sudah terpasang, lalu jalankan di folder proyek:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` (atau URL yang tampil di terminal).

## Skrip Penting

- `npm run dev` — Menjalankan server Vite mode pengembangan.
- `npm run build` — Mem-build aplikasi ke folder `dist/`.
- `npx tsx --test src/utils/calculators.test.ts src/utils/search.test.ts` — Menjalankan unit test logika kalkulator & pencarian.

## Cara Menambah Paket Game Baru

1. Tambahkan file gambar sampul (opsional) ke `src/assets/images/`.
2. Buka `src/data/games.ts`, tambahkan objek `GamePack` baru ke array `GAME_PACKS`.
3. Isi properti `features` sesuai kebutuhan game (`'guides' | 'counters' | 'damageCalc' | 'farmingCalc' | 'map' | 'recipes' | 'tips'`) — tab di halaman detail game dan indeks pencarian akan otomatis menyesuaikan.

## Konfigurasi Firebase (Opsional untuk Forum Cloud)

Proyek ini sudah menyertakan `firebase-applet-config.json`, `firebase-blueprint.json`, dan `firestore.rules`. Jika ingin memakai proyek Firebase Anda sendiri:
1. Ganti nilai di `firebase-applet-config.json` dengan konfigurasi web app Firebase Anda.
2. Aktifkan **Google Sign-In** di Firebase Authentication dan buat database **Firestore**.
3. Deploy `firestore.rules` ke proyek Firebase Anda dan tinjau kembali aturan akses sebelum dipublikasikan secara luas.
