# SE-189: Peringatan Data Belum Valid & Konfirmasi Abaikan pada `PayrollExcelImportModal`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-188 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 09:50 |

## Tugas
Menambahkan peringatan `AlertBanner` + filter status (`unmatched` / `matched`) serta konfirmasi khusus (`ConfirmDialog` warning) apabila masih ada baris data payroll yang belum valid/belum cocok sebelum membuat Proses Payroll di `PayrollExcelImportModal.tsx` (selaras dengan `AttendanceExcelImportModal` & `EmployeeExcelImportModal`).

## Referensi
- Kode terkait: `src/main/features/payroll/PayrollExcelImportModal.tsx`, `src/main/features/attendance/AttendanceExcelImportModal.tsx`
- Tiket terkait: [SE-188](SE-188-import-payroll-excel-dan-template.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tidak ada — user meminta perilaku peringatan & konfirmasi abaikan data belum valid disamakan dengan modal import lainnya. | - | user |

<!-- Level: mini — penambahan warning banner, filter status, dan pesan konfirmasi abaikan di PayrollExcelImportModal -->

## Kriteria Selesai
- [x] `AlertBanner` tampil saat `remainingUnmatchedCount > 0` dengan tombol cepat `Lihat Belum Cocok`.
- [x] Filter `<Select>` (`Semua Baris`, `Perlu Mapping`, `Sudah Cocok`) berfungsi pada tabel pratinjau.
- [x] `ConfirmDialog` menampilkan peringatan khusus bila masih ada baris belum valid yang akan diabaikan.
- [x] `npx.cmd vite build` lulus 0 error dan 0 error `tsc` pada `PayrollExcelImportModal.tsx`.

## Checklist Pengerjaan
- [x] Tambahkan `filter` state, `remainingUnmatchedCount`, `AlertBanner`, dan `<Select>` filter pada `PayrollExcelImportModal.tsx`.
- [x] Sesuaikan `ConfirmDialog` untuk kasus `remainingUnmatchedCount > 0`.
- [x] Jalankan `vite build` & `tsc --noEmit` cek file terkait.
- [x] Update `CHANGELOG.md`, tiket, dan commit.

## Log Progres
- 2026-12-16 09:50 — Perubahan selesai; `vite build` lulus (844ms) dan 0 error `tsc` pada `PayrollExcelImportModal.tsx`; CHANGELOG & tiket diperbarui; status `done`.
- 2026-12-16 09:46 — Tiket dibuat (`in-progress`).

## Hasil
- Ringkasan: Menambahkan peringatan `AlertBanner` (`Data Belum Valid Terdeteksi` + tombol `Lihat Belum Cocok`), filter status pencocokan, serta konfirmasi `ConfirmDialog` (`variant="danger"`, `Ya, Abaikan & Buat`) apabila masih terdapat baris belum cocok sebelum membuat Proses Payroll.
- Artefak: `src/main/features/payroll/PayrollExcelImportModal.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-189-peringatan-dan-konfirmasi-import-payroll.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 844ms`); `tsc --noEmit` → 0 error pada `PayrollExcelImportModal.tsx`.
- Handoff: Ditutup oleh Software Engineer (`project.md` menonaktifkan unit test & QC).
