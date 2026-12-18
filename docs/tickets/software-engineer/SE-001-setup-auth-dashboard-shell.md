# SE-001: Implementasi Setup Vite React + TS, Login, Forgot Password, & Dashboard Shell

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | review |
| Jenis | feature |
| Prioritas | P1 |
| Severity | n/a |
| Induk | PM-001 |
| Dari | Architect (ARC-001) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 14:48 |

## Tugas
Menginisialisasi project `hr-frontend` (Vite + React + TypeScript, Axios, Zod, Tailwind CSS, React Router, Lucide Icons) dan mengimplementasikan halaman Login (Boxed), Forgot Password (Boxed), Dashboard Shell kosongan, i18n terpusat (ID default / EN switchable), serta integrasi kontrak REST API `hr-backend` sesuai `REQ-001`, `UI-001`, dan `ADR-001`.

## Referensi
- Requirement: [REQ-001](../../requirements/REQ-001-auth-dashboard-shell.md) (AC-1..AC-11)
- Desain: [UI-001](../../design/UI-001-auth-dashboard-shell.md)
- Arsitektur: [ADR-001](../../adr/ADR-001-frontend-auth-i18n-architecture.md), [route-map.md](../../route-map.md)
- Kontrak Backend: `../hr-backend/docs/api-spec/auth.md`, `../hr-backend/docs/api-spec/user.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-02 | Stack & styling | Vite + React + TS, Axios, Zod, Tailwind CSS | user (PM-001) |
| 2026-12-02 | Layout & i18n | Boxed auth + Dashboard shell; ID (default) & EN switchable dengan config terpusat | user (PM-001) |

## Kriteria Selesai
- [x] `package.json`, `tsconfig.json`, `vite.config.ts` (dengan proxy `/api`), dan `.env.example` terkonfigurasi; `npm.cmd run build` & `npm.cmd run typecheck` lulus 0 error.
- [x] Tema warna (`#155E3B`, `#D97706`, `#10B981`, `#13231B`, `#EDF4F0`) dan font (`Plus Jakarta Sans`, `Inter`) serta `src/assets/img/logo.png` terpasang sesuai `UI-001`.
- [x] Konfigurasi i18n terpusat (`id.ts`, `en.ts`, `LanguageSwitcher`) berfungsi di semua halaman dan tersimpan di `localStorage`.
- [x] Login (`/login`), Forgot Password (`/forgot-password`), dan Dashboard Shell (`/dashboard`) terhubung ke kontrak `/api/auth/*` dan `/api/users/me` dengan validasi Zod & Axios refresh interceptor.
- [x] Route guard (`ProtectedRoute`, `GuestRoute`) melindungi `/dashboard` dan mengarahkan user terautentikasi dari `/login`.
- [x] `.agent/memory/project.md`, `.agent/context/`, `docs/CHANGELOG.md`, dan `docs/route-map.md` diperbarui.

## Checklist Pengerjaan
- [x] Inisialisasi `package.json`, `vite.config.ts`, `tsconfig.json`, `.env.example`, `index.html`, `src/index.css` (Tailwind v4 + tokens), dan install dependencies.
- [x] Implementasi `src/config/env.ts` & `src/config/i18n/` (`types.ts`, `id.ts`, `en.ts`, `index.ts`, `context.tsx`).
- [x] Implementasi `src/lib/http.ts` (Axios + single-flight refresh interceptor) & `src/features/auth/` (`auth.schema.ts`, `auth.api.ts`, `auth.context.tsx`).
- [x] Implementasi komponen Atomic Design (`atoms/`, `molecules/`, `organisms/`, `templates/`).
- [x] Implementasi halaman (`LoginPage.tsx`, `ForgotPasswordPage.tsx`, `DashboardPage.tsx`) & `App.tsx` routing.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` (0 error).
- [x] Update `.agent/memory/project.md`, `.agent/context/`, `docs/CHANGELOG.md`, dan buat tiket handoff `SEC-001` & `QC-001`.

## Log Progres
- 2026-12-02 14:48 — Typecheck & production build lulus (`0` error). Dokumen hidup, memory, dan context diperbarui; `SEC-001` & `QC-001` dibuat; `SE-001` berstatus `review`.
- 2026-12-02 14:47 — Mulai implementasi `SE-001` (`in-progress`).

## Hasil
- Tujuan: `REQ-001` (AC-1..AC-11), `UI-001`, `ADR-001`
- Perubahan: Setup `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `src/config/{env.ts,i18n/*}`, `src/lib/http.ts`, `src/features/auth/*`, `src/components/{atoms,molecules,organisms,templates}/*`, `src/pages/{LoginPage,ForgotPasswordPage,DashboardPage}.tsx`, `src/App.tsx`, `src/main.tsx`.
- Test: n/a — unit test opsional pada setup awal (`02-kualitas-kode.md`), akan diverifikasi fungsional oleh QC (`QC-001`).
- Build/Lint: `npm.cmd run typecheck` (`tsc --noEmit`) → lulus 0 error; `npm.cmd run build` (`tsc --noEmit && vite build`) → sukses (`dist/assets/index-*.js`, `dist/assets/index-*.css`, built in 829ms).
- Dokumen diperbarui: `.agent/memory/project.md`, `.agent/context/src-auth.md`, `.agent/context/_index.md`, `docs/CHANGELOG.md`, `docs/route-map.md`.
- Area berisiko untuk reviewer: `src/lib/http.ts` (interceptor refresh `401`), `src/features/auth/auth.context.tsx` (session bootstrap), integrasi live dengan `hr-backend` belum dijalankan di runtime browser pada sesi ini.
- Handoff: SEC-001, QC-001
