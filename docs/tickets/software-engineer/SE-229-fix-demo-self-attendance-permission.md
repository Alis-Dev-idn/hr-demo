# SE-229: Fix Self-Absen Tidak Muncul pada Role Supervisor & Pegawai di Mode Demo

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 17:28 |

## Tugas
Memperbaiki bug tombol self-absen (Masuk / Pulang & Ajukan WFA/WFH) tidak muncul untuk role `Supervisor` dan `Pegawai` di `hr-demo`:
- Tambahkan aksi `'CREATE'` pada permission kode `401` (`MENU_LOG_ABSENSI`) di `supervisorPerms` dan `staffPerms` pada `src/main/demo/demoSeed.ts`, karena `AttendanceLogPage.tsx` mensyaratkan `canCreate` (`MENU_LOG_ABSENSI:CREATE`) untuk merender tombol self-absen.
- Naikkan `DB_VERSION` di `src/main/demo/demoStore.ts` (`8` → `9`) agar database demo di `localStorage` otomatis diperbarui.

## Referensi
- File terdampak: `src/main/demo/demoSeed.ts`, `src/main/demo/demoStore.ts`
- Halaman terkait: `src/main/pages/attendance/AttendanceLogPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Self-absen selain admin juga tidak muncul di demo | Akar masalah: `supervisorPerms` & `staffPerms` pada `demoSeed.ts` hanya memiliki `{ code: 401, actions: ['READ'] }` tanpa `'CREATE'`. | riset kode |

<!-- Level: mini — penambahan permission CREATE pada kode 401 di demoSeed.ts + bump DB_VERSION. -->

## Kriteria Selesai
- [x] `supervisorPerms` dan `staffPerms` memiliki `{ code: 401, actions: ['READ', 'CREATE'] }`.
- [x] `DB_VERSION` di `demoStore.ts` dinaikkan ke `9` sehingga cache lama otomatis ter-migrate.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Tambah `'CREATE'` pada `401` di `supervisorPerms` & `staffPerms` (`demoSeed.ts`)
- [x] Bump `DB_VERSION` ke `9` di `demoStore.ts`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 17:28 — Selesai. `tsc` 0 error pada `demoSeed.ts` & `demoStore.ts`; `vite build` lulus (`built in 639ms`). Tiket ditutup `done`.
- 2026-12-18 17:27 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Memastikan tombol self-absen tampil untuk role `Supervisor` dan `Pegawai` di mode demo.
- Kelas perubahan: `fe`
- Perubahan: `src/main/demo/demoSeed.ts` (`401: ['READ', 'CREATE']` pada `supervisorPerms` & `staffPerms`), `src/main/demo/demoStore.ts` (`DB_VERSION = 9`).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file diubah), `npx.cmd vite build` lulus (`built in 639ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
