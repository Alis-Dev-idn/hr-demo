# SE-136: Konfirmasi Sebelum Apply Jika Masih Ada Data Bermasalah pada Import Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-135 |
| Dari | User (langsung) |
| Dibuat | 2026-12-13 |
| Update | 2026-12-13 06:31 |

## Tugas
Menambahkan `ConfirmDialog` pada `EmployeeExcelImportModal.tsx` sebelum menjalankan apply import apabila masih terdapat baris data dengan peringatan (`activeWarningRowCount > 0`) yang belum diperbaiki.

<!-- Level: mini — penambahan ConfirmDialog guard pada handleApply -->

## Kriteria Selesai
- [x] Klik `Terapkan & Simpan` saat `activeWarningRowCount > 0` memunculkan `ConfirmDialog` konfirmasi.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah state `confirmWarningOpen` dan `ConfirmDialog` di `src/features/employees/EmployeeExcelImportModal.tsx`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error, lalu update `docs/CHANGELOG.md`.

## Log Progres
- 2026-12-13 06:31 — Typecheck & build lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup `done`.
- 2026-12-13 06:29 — Tiket dibuat dari permintaan langsung user (`alur: feature`, `level: mini`).

## Hasil
- Ringkasan: Menambahkan `ConfirmDialog` sebelum apply import pegawai bila masih ada baris dengan peringatan yang belum diperbaiki.
- Artefak: `src/features/employees/EmployeeExcelImportModal.tsx`, `docs/CHANGELOG.md`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
