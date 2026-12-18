# DES-022: Pemisahan Tab Approval & Riwayat, Self-Approval Guard, Modal Tolak, DatePicker Bulan/Tahun, Fix Picker Role, & Unsaved Changes Guard

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:20 |

## Tugas
Merancang spesifikasi UI/UX & perilaku untuk 6 poin:
1. Pemisahan tab **Pengajuan**, **Approval** (hanya antrean `pending` dari user lain; langsung hilang setelah diproses), dan **Riwayat** (riwayat pengajuan user yang sudah diproses `approved`/`rejected`) pada semua halaman ber-approval (`AttendanceLogPage`, `LeaveRequestPage`, `OvertimePage`).
2. Pencegahan **self-approval**: user tidak boleh menyetujui/menolak pengajuan miliknya sendiri.
3. **Konfirmasi penolakan + alasan penolakan (opsional)** sebelum menolak pengajuan.
4. Peningkatan `DatePicker`: pemilih langsung **Bulan** (grid 12 bulan) & **Tahun** (grid tahun dengan navigasi dekade) agar tidak perlu klik panah kiri/kanan berulang.
5. Perbaikan bug `PermissionPicker` di `RoleMatrixPanel`: menyembunyikan menu induk yang grupnya sudah ada di matriks (dan pastikan state sinkron saat reload/ganti role).
6. **Unsaved Changes Guard**: peringatan `ConfirmDialog` saat pindah halaman di aplikasi (`useBlocker`) dan dialog native `beforeunload` saat reload/tutup browser ketika ada form/edit yang belum disimpan.

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Tab Approval hanya Pending atau ada Riwayat? | Tab Approval hanya antrean Pending dari user lain (hilang setelah diproses), ditambah tab Riwayat untuk melihat riwayat pengajuan user | user |
| 2026-12-08 | Bug pilihan menu di Role & Hak Akses | Sembunyikan menu induk yang grupnya sudah ada di matriks | user |
| 2026-12-08 | Peringatan perubahan belum disimpan | ConfirmDialog kustom saat pindah halaman + dialog native browser (`beforeunload`) saat reload/tutup tab | user |

<!-- Level: standar — Penyesuaian UI lintas halaman, komponen DatePicker, dan guard navigasi. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-022 | done | Spesifikasi UI-022 disetujui |
| 2 | Software Engineer | SE-033 (BE) / SE-045 (FE) | done | Implementasi backend & frontend selesai (`tsc` & `vite build` hijau) |
Jalur: Designer → Software Engineer (QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus

## Kriteria Selesai
- [x] Spesifikasi `docs/design/UI-022-approval-tabs-datepicker-role-unsaved-guard.md` tertulis lengkap & terdaftar di `docs/design/_index.md`.
- [x] Tiket handoff `SE-033` (BE) dan `SE-045` (FE) dibuat.

## Log Progres
- 2026-12-08 14:22 — Spesifikasi `UI-022` selesai, tiket `SE-033` (BE) & `SE-045` (FE) dibuat. Status `DES-022` -> `done`.
- 2026-12-08 14:20 — Tiket `DES-022` dibuat setelah klarifikasi awal terpadu. Status `in-progress`.

## Hasil
- Ringkasan: Spesifikasi UI/UX `UI-022` untuk pemisahan tab Pengajuan/Approval/Riwayat, modal konfirmasi penolakan, DatePicker bulan/tahun, fix `PermissionPicker`, dan Unsaved Changes Guard selesai disusun.
- Artefak: `docs/design/UI-022-approval-tabs-datepicker-role-unsaved-guard.md`
- Verifikasi: n/a — dokumen desain.
- Handoff: `SE-033` (BE) & `SE-045` (FE)
