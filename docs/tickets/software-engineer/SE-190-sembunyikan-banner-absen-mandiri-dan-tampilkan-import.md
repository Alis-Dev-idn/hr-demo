# SE-190: Sembunyikan Banner "Fitur absensi mandiri tidak aktif" Saat Tanpa Akses & Tampilkan Import/Catat Manual untuk `MENU_LOG_ABSENSI:CREATE`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 09:58 |

## Tugas
1. Menyembunyikan banner peringatan `Fitur absensi mandiri tidak aktif untuk akun/perusahaan ini.` pada `AttendanceLogPage.tsx` apabila pengguna tidak memiliki akses absen mandiri (`!canSelfAttend`).
2. Memastikan tombol **Import Excel** dan **Catat Absensi Manual** pada `AttendanceLogPage.tsx` tetap tersedia bagi pengguna dengan permission `MENU_LOG_ABSENSI:CREATE` (`canCreate`), tanpa mensyaratkan `actorIsAdminOrSuper` ataupun akses absensi mandiri.

## Referensi
- Kode terkait: `src/main/pages/attendance/AttendanceLogPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tidak ada — instruksi eksplisit user. | - | user |

<!-- Level: mini — perbaikan 2 kondisi render di AttendanceLogPage.tsx -->

## Kriteria Selesai
- [x] Banner `todayStatus.attendanceBlockReason` hanya tampil saat `canSelfAttend` bernilai `true`.
- [x] Tombol `Import Excel` dan `Catat Absensi Manual` tampil untuk semua peran dengan `canCreate` (`MENU_LOG_ABSENSI:CREATE`).
- [x] `npx.cmd vite build` lulus 0 error dan 0 error `tsc` pada `AttendanceLogPage.tsx`.

## Checklist Pengerjaan
- [x] Perbarui kondisi `AlertBanner` & tombol `Import Excel` / `addManualLog` di `AttendanceLogPage.tsx`.
- [x] Jalankan `vite build` & cek `tsc --noEmit` untuk `AttendanceLogPage.tsx`.
- [x] Update `CHANGELOG.md`, tiket, dan commit.

## Log Progres
- 2026-12-16 09:58 — Perubahan selesai; `vite build` lulus (661ms) dan 0 error `tsc` pada `AttendanceLogPage.tsx`; CHANGELOG & tiket diperbarui; status `done`.
- 2026-12-16 09:55 — Tiket dibuat (`in-progress`).

## Hasil
- Ringkasan: Menyembunyikan banner `attendanceBlockReason` saat `!canSelfAttend` serta membuka tombol `Import Excel` dan `Catat Absensi Manual` untuk seluruh pengguna dengan `MENU_LOG_ABSENSI:CREATE` pada `AttendanceLogPage.tsx`.
- Artefak: `src/main/pages/attendance/AttendanceLogPage.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-190-sembunyikan-banner-absen-mandiri-dan-tampilkan-import.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 661ms`); `tsc --noEmit` → 0 error pada `AttendanceLogPage.tsx`.
- Handoff: Ditutup oleh Software Engineer (`project.md` menonaktifkan unit test & QC).
