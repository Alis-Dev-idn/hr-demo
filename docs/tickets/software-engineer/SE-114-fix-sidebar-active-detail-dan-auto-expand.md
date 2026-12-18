# SE-114: Fix Active State Halaman Detail & Auto-Expand Grup Sidebar Saat Navigasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:18 |

## Tugas
Perbaiki dua bug pada `Sidebar.tsx`:
1. Saat berada di halaman detail atau sub-halaman (mis. `/employees/:id`, `/employees/import`, `/users/:id`, `/payroll/process/new`, `/payroll/process/:id`, `/attendance/import`), highlight menu aktif di sidebar hilang.
2. Saat melompat/bernavigasi ke halaman dalam grup sidebar yang sedang di-collapse (tersembunyi), termasuk grup `payroll` dan `profile`, grup tersebut harus otomatis terbuka (`show`).

## Referensi
- Kode terkait: `src/components/organisms/Sidebar.tsx`, `src/App.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — penyebab ditemukan langsung di `Sidebar.tsx` | Gunakan pencocokan prefix/sub-route untuk item navigasi yang memiliki halaman detail/import, lengkapi `payroll` & `profile` di `useEffect` auto-expand, dan jalankan auto-expand pada perubahan `[pathname, activeGroup]` | kode |

<!-- Level: mini — Perbaikan logika active route dan expand grup di `Sidebar.tsx`. -->

## Kriteria Selesai
- [x] Seluruh halaman detail & sub-route (`/employees/:id`, `/employees/import`, `/users/:id`, `/payroll/process/new`, `/payroll/process/:id`, `/attendance/import`, `/dashboard/*`, dll.) tetap menyalakan status `active` pada item sidebar induknya.
- [x] Navigasi ke halaman dalam grup sidebar mana pun (termasuk `payroll` & `profile`) yang sedang tersembunyi/collapsed otomatis membuka grup tersebut.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `useEffect` auto-expand (tambah `payroll`, `profile`, dan dependency `pathname`) di `src/components/organisms/Sidebar.tsx`.
- [x] Perbarui pencocokan `active` untuk seluruh halaman detail & sub-route di `src/components/organisms/Sidebar.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-114`.

## Log Progres
- 2026-12-12 12:18 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:15 — Tiket dibuat (`in-progress`), Level: mini. Akar masalah ditemukan di `Sidebar.tsx`: `active` memakai `===` ketat dan `useEffect` auto-expand melewatkan `payroll`/`profile` serta hanya bergantung pada `activeGroup`.

## Hasil
- Tujuan: Memperbaiki active state halaman detail dan auto-expand grup sidebar saat navigasi.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/Sidebar.tsx` (`isRouteMatch`, `isEmployeeListActive`, dan `useEffect` auto-expand `[pathname, activeGroup]` termasuk `payroll` & `profile`).
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules, 550ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: perbaikan sidebar selesai dan verifikasi build lulus.
