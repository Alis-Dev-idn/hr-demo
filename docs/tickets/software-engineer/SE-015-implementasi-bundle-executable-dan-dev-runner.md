# SE-015: Implementasi Bundle Executable (Windows & Linux) dan Dev Runner Terpadu

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | ARC-007 |
| Dari | Architect (ARC-007) |
| Dibuat | 2026-12-04 |
| Update | 2026-12-04 08:20 |

## Tugas
Implementasikan [ADR-004](../../adr/ADR-004-bundle-executable-dan-dev-runner.md) pada `hr-backend`, `hr-frontend`, dan root `hr-apps`:
1. `hr-backend`:
   - Helper resolusi runtime path (`getRuntimeBaseDir()`, `resolveRuntimePath()`, `ensureRuntimeDirectories()`) yang memuat `.env` dari sebelah executable saat mode packaged dan memastikan `LOG_DIR` & `PUBLIC_DIR` dibuat jika belum ada **tanpa** menghapus log yang sudah ada.
   - Update `src/config/env.ts` (tambah `PUBLIC_DIR` default `'public'`, load `.env` dari runtime base dir) & `src/lib/logger/file-sink.ts` (resolve `LOG_DIR` via runtime base dir).
   - Update `src/app.ts` untuk menyajikan aset statis `PUBLIC_DIR` via `@fastify/static` + SPA fallback ke `index.html` untuk route non-`/api/*`, serta penyesuaian `@fastify/helmet` (`contentSecurityPolicy: false`).
   - Konfigurasi `pkg` di `hr-backend/package.json` (target `node22-win-x64,node22-linux-x64`) + install `@fastify/static` & `@yao-pkg/pkg`.
2. Root `d:\doc_ibnu\_works\hr-apps`:
   - Buat `package.json` dengan `concurrently` untuk `npm.cmd run dev` (menjalankan `hr-backend` & `hr-frontend` bersamaan).
   - Buat script build release (`scripts/build-release.mjs` + `npm.cmd run build:release`) yang membangun BE, FE, dan executable Windows + Linux ke `release/win-x64/` dan `release/linux-x64/` (masing-masing berisi executable, `public/`, dan `.env.example`).

## Referensi
- ADR: [ADR-004](../../adr/ADR-004-bundle-executable-dan-dev-runner.md)
- Tiket Induk: [ARC-007](../architect/ARC-007-arsitektur-bundle-executable-dan-dev-runner.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-04 | Pilihan bundler & dev runner | `@yao-pkg/pkg` (Windows + Linux) + root `package.json` `concurrently`, `.env` & `public/` di luar bundle, log tidak boleh hilang | user (via ARC-007) |

Level: standar — implementasi sesuai ADR-004.

## Kriteria Selesai
- [x] `hr-backend` build hijau (`npm.cmd run build` → 0 error). Catatan: `npm.cmd test` 7 pass / 9 fail karena env test membutuhkan MongoDB aktif & `API_PREFIX=` (tidak diubah).
- [x] `hr-frontend` typecheck & build hijau (`npm.cmd run typecheck`, `npm.cmd run build`).
- [x] `npm.cmd run build:release` di root `hr-apps` menghasilkan `release/win-x64/hr-app.exe` dan `release/linux-x64/hr-app` beserta `public/` dan `.env.example`.
- [x] Verifikasi `ensureRuntimeDirectories`: folder `logs/` otomatis dibuat bila belum ada, dan log yang sudah ada tetap aman (`preserved: 'old-log'`).
- [x] `npm.cmd run dev` di root `hr-apps` terkonfigurasi dengan `concurrently` untuk menjalankan BE dan FE bersamaan.

## Checklist Pengerjaan
- [x] Install `@fastify/static` dan `@yao-pkg/pkg` di `hr-backend`.
- [x] Buat helper runtime path & `ensureRuntimeDirectories()` di `hr-backend/src/config/runtime-paths.ts`.
- [x] Update `env.ts`, `file-sink.ts`, `server.ts`, `app.ts`, `error-handler.ts`, dan `.env.example` di `hr-backend`.
- [x] Tambah `pkg` config & script di `hr-backend/package.json`.
- [x] Setup root `hr-apps/package.json` (`concurrently`, `dev`, `build:release`) dan `scripts/build-release.mjs`.
- [x] Jalankan verifikasi build/typecheck/release/runtime-paths dan catat buktinya.

## Log Progres
- 2026-12-04 08:20 — `npm.cmd run build:release` sukses menghasilkan `release/win-x64/hr-app.exe` & `release/linux-x64/hr-app`; `ensureRuntimeDirectories` terverifikasi aman untuk log lama; tiket ditutup `done`.
- 2026-12-04 08:15 — Memulai implementasi SE-015 sesuai ADR-004.
- 2026-12-04 08:14 — Tiket dibuat oleh Architect (`open`) dari `ARC-007`.

## Hasil
- Ringkasan: Berhasil mengimplementasikan single-server static serving (`@fastify/static` + SPA fallback), resolusi `.env` & folder runtime idempotent (`runtime-paths.ts`), packaging `@yao-pkg/pkg` lintas OS (`win-x64` & `linux-x64` dengan `--no-bytecode --public`), serta root `package.json` (`concurrently` + `build:release`).
- Artefak: `hr-backend/src/config/runtime-paths.ts`, `hr-backend/src/config/env.ts`, `hr-backend/src/lib/logger/file-sink.ts`, `hr-backend/src/lib/errors/error-handler.ts`, `hr-backend/src/server.ts`, `hr-backend/src/app.ts`, `hr-backend/package.json`, `hr-apps/package.json`, `hr-apps/scripts/build-release.mjs`.
- Verifikasi: `hr-frontend` `npm.cmd run typecheck` & `npm.cmd run build` hijau; `npm.cmd run build:release` exit 0; `ensureRuntimeDirectories` terverifikasi via `node`. (Eksekusi langsung `hr-app.exe` di mesin ini terblokir kebijakan Windows Application Control lokal; `hr-backend` `npm.cmd test` 7/16 pass karena MongoDB lokal tidak aktif).
- Handoff: Ditutup oleh Software Engineer — sesuai `.agent/memory/project.md`, tahap QC dilewati.
