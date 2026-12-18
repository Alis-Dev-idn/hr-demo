# SE-119: Posisi Tombol Filter Pojok Kanan (`justify-between`) & Tampilkan Nama Pegawai Terkunci pada Modal Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | SE-118 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:50 |

## Tugas
1. Gunakan `justify-between` pada `ResponsiveFilterBar.tsx` agar tombol `Filter` tetap berada di pojok kanan sementara `SearchInput` berada di kiri.
2. Pada modal absensi `AttendanceLogPage.tsx`, tampilkan selalu field `Nama Pegawai` (bukan `Pengguna`, termasuk saat edit log) dalam kondisi terkunci (`readOnly`/`disabled`) ketika dibuka dari baris tabel.

## Referensi
- Kode terkait: `src/components/organisms/ResponsiveFilterBar.tsx`, `src/pages/AttendanceLogPage.tsx`
- Tiket terkait: [SE-118](SE-118-fix-search-width-dan-locked-user-absensi.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — instruksi langsung dari user | Tambah `justify-between` di `ResponsiveFilterBar.tsx`; tampilkan `Nama Pegawai` & `Tanggal` terkunci untuk semua modal dari baris tabel di `AttendanceLogPage.tsx` | user |

<!-- Level: mini — Penyesuaian layout flex dan label/visibilitas field modal absensi. -->

## Kriteria Selesai
- [x] Tombol `Filter` di `ResponsiveFilterBar.tsx` berada di pojok kanan (`justify-between`).
- [x] Modal catatan absensi di `AttendanceLogPage.tsx` memakai label `Nama Pegawai` dan selalu menampilkan nama pegawai terkunci (`readOnly`/`disabled`) saat dibuka dari baris tabel (baik `not_logged` maupun edit).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `src/components/organisms/ResponsiveFilterBar.tsx`.
- [x] Perbarui `src/pages/AttendanceLogPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-119`.

## Log Progres
- 2026-12-12 12:50 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:48 — Tiket dibuat (`in-progress`), Level: mini.

## Hasil
- Tujuan: Menempatkan tombol Filter di pojok kanan (`justify-between`) dan memastikan `Nama Pegawai` selalu tampil terkunci pada modal catatan absensi.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/ResponsiveFilterBar.tsx`, `src/pages/AttendanceLogPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 548ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: perbaikan selesai dan build lulus.
