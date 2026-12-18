# SE-120: Sembunyikan Pegawai dalam Proses Kenaikan Jabatan Aktif pada Pilihan Tambah

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:58 |

## Tugas
Pada modal tambah Kenaikan Jabatan (`PromotionsPage.tsx`), kecualikan pegawai yang sedang dalam tahap proses kenaikan jabatan (`status: 'active'`) dari pilihan `AsyncSelect` pegawai menggunakan `excludeActivePromotion: true`.

## Referensi
- Kode terkait: `src/features/employees/employees.api.ts`, `src/pages/PromotionsPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-087-exclude-active-promotion-employees.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada | Teruskan `excludeActivePromotion: !editingItem ? true : undefined` dari `PromotionsPage` ke `listEmployeesApi` | kode |

<!-- Level: mini — Penambahan parameter query di `listEmployeesApi` dan `PromotionsPage.tsx`. -->

## Kriteria Selesai
- [x] `listEmployeesApi` mendukung `excludeActivePromotion?: boolean`.
- [x] `PromotionsPage.tsx` mengirim `excludeActivePromotion: true` saat mode tambah jadwal kenaikan jabatan.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `src/features/employees/employees.api.ts`.
- [x] Perbarui `src/pages/PromotionsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-120`.

## Log Progres
- 2026-12-12 12:58 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:55 — Tiket dibuat (`in-progress`), Level: mini.

## Hasil
- Tujuan: Menyembunyikan pegawai yang masih dalam proses kenaikan jabatan aktif dari dropdown tambah jadwal kenaikan jabatan.
- Kelas perubahan: fe
- Perubahan: `src/features/employees/employees.api.ts`, `src/pages/PromotionsPage.tsx`.
- Kontrak/Data: n/a (memakai query `excludeActivePromotion` dari `SE-087`).
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 583ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: perbaikan selesai dan build lulus.
