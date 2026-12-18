# ADR-004: Bundle Executable Lintas OS (Windows & Linux) dan Dev Runner Terpadu

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | ARC-007 |
| Tanggal | 2026-12-04 |

## Konteks
Project terdiri dari dua repository terpisah di bawah `hr-apps/`:
- `hr-backend`: Fastify v5 + TypeScript (`CommonJS`) + Mongoose (MongoDB).
- `hr-frontend`: React 19 + Vite 8 + TypeScript 7, mengonsumsi API melalui relative path `VITE_API_BASE_URL=/api`.

Kebutuhan user:
1. Membundle keduanya menjadi satu executable untuk target **Windows** (`.exe`) dan **Linux Ubuntu** (`x64`), dengan `.env` dan aset frontend (`public/`) tetap berada di luar executable.
2. Saat startup, backend memeriksa folder runtime yang dibutuhkan dan membuatnya jika belum ada, **tanpa** menghapus atau menimpa log backend yang sudah ada.
3. Menyediakan perintah tunggal untuk menjalankan `dev` mode keduanya secara bersamaan.

## Opsi yang Dipertimbangkan

### A. Packaging Executable
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi 1: `@yao-pkg/pkg` (Terpilih)** | Mendukung cross-compile langsung dari Windows ke `win-x64` dan `linux-x64`; kompatibel penuh dengan CommonJS, Fastify, dan Mongoose | Ukuran binary ±50–70 MB | Native addon (jika ada di masa depan) perlu perhatian khusus |
| Opsi 2: `esbuild` + Node.js SEA | Bawaan Node.js v24 tanpa bundler pihak ketiga | Tidak bisa cross-compile Linux dari Windows (harus build di Ubuntu/WSL); perlu konfigurasi ekstra untuk dynamic require | Proses rilis butuh 2 mesin/VM |

### B. Dev Runner Terpadu
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi 1: Root `package.json` + `concurrently` (Terpilih)** | Cross-platform (Windows & Linux), output berlabel warna `[BE]`/`[FE]`, terminasi `Ctrl+C` bersih | Menambah 1 `package.json` + `node_modules` kecil di root `hr-apps/` | Minimal |
| Opsi 2: Script `.ps1` / `.sh` terpisah | Tanpa dependency tambahan | Harus maintain 2 script OS berbeda, terminasi proses paralel di Windows sering kurang bersih | Inkonsistensi antar OS |

## Keputusan
1. Menggunakan **Single-Server Architecture** di produksi: `hr-backend` (Fastify) melayani API di `API_PREFIX` (`/api`) sekaligus menyajikan static build `hr-frontend` dari folder `public/` eksternal via `@fastify/static` + SPA fallback ke `index.html`.
2. Menggunakan **`@yao-pkg/pkg`** (`node22-win-x64`, `node22-linux-x64`) untuk menghasilkan executable Windows dan Linux Ubuntu.
3. Menambahkan **root `package.json`** di `d:\doc_ibnu\_works\hr-apps` dengan `concurrently` untuk `dev`, serta script `build:release` yang menyusun folder distribusi siap pakai:
   - `release/win-x64/` (`hr-app.exe`, `public/`, `.env.example`)
   - `release/linux-x64/` (`hr-app`, `public/`, `.env.example`)

## Desain

### 1. Resolusi Path Runtime & `.env` Eksternal
Di mode packaged (`pkg`), `process.cwd()` bisa berbeda dengan lokasi executable (misalnya saat dijalankan lewat systemd di Ubuntu atau shortcut Windows). Oleh karena itu:
- `getRuntimeBaseDir()`:
  - Jika `Boolean((process as { pkg?: unknown }).pkg)` bernilai `true` → gunakan `path.dirname(process.execPath)`.
  - Jika mode dev / `node dist/server.js` biasa → gunakan `process.cwd()`.
- `dotenv.config({ path: path.join(getRuntimeBaseDir(), '.env') })` dipanggil di `src/config/env.ts` sebelum validasi Zod.
- `PUBLIC_DIR` (env opsional, default `'public'`) dan `LOG_DIR` (default `'logs'`) di-resolve relatif terhadap `getRuntimeBaseDir()`.

### 2. Inisialisasi Direktori Idempotent (Aman untuk Log)
Fungsi `ensureRuntimeDirectories()` dipanggil di awal `bootstrap()` pada `src/server.ts`:
- Mengecek keberadaan `LOG_DIR` dan `PUBLIC_DIR`.
- Jika belum ada → `fs.mkdirSync(dir, { recursive: true })`.
- Jika sudah ada → **tidak melakukan penghapusan atau penimpaan** apa pun. `file-sink.ts` juga menggunakan `fs.appendFileSync`, sehingga log harian yang sudah ada tetap utuh.

### 3. Static Serving & SPA Fallback (`src/app.ts`)
```text
Request masuk
  ├── /api/*  ──▶ Fastify API routes (atau 404 JSON jika endpoint tidak ada)
  └── /*      ──▶ @fastify/static (public/)
                    └── tidak ditemukan (GET/HEAD) ──▶ public/index.html (SPA fallback)
```
- `@fastify/helmet` dikonfigurasi dengan `contentSecurityPolicy: false` agar script/style hasil build Vite dapat berjalan normal di browser.

## Konsekuensi
- **Positif:** Satu binary per OS, `.env` mudah dikonfigurasi per environment, aset FE dapat diperbarui di `public/` tanpa rebuild binary, log aman antar-restart.
- **Negatif / Utang Teknis:** MongoDB tetap harus tersedia sebagai service eksternal via `MONGODB_URI`.
- **Dampak / Rollback:** Perubahan hanya di layer startup/app Fastify dan script build root; rollback cukup menghapus registrasi `@fastify/static` dan script build.

## Catatan untuk Security & QC
- **Titik sensitif:** Pastikan `.env` tidak pernah ikut ter-copy ke `release/` (hanya `.env.example` yang disalin), dan `@fastify/static` hanya melayani folder `public/` (bukan root directory yang berisi `.env` atau `logs/`).
- **Skenario kritis:**
  1. Jalankan saat `logs/` dan `public/` belum ada → folder otomatis terbuat, server tetap hidup.
  2. Jalankan ulang saat `logs/app-*.log` sudah ada → isi log lama tetap ada dan bertambah (append).
  3. Refresh halaman SPA di `/dashboard` atau `/users` → kembali `200 OK` dengan `index.html`, sedangkan `/api/tidak-ada` tetap `404` JSON.
