# DES-038: Desain Tombol & Spesifikasi Export Excel (Detail Payroll, Laporan Pegawai, Laporan Payroll)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:18 |

## Tugas
Merancang spesifikasi UI tombol **Export Excel** dan struktur sheet Excel untuk 3 halaman:
1. Detail Proses Payroll (`PayrollProcessDetailPage`)
2. Laporan Pegawai (`EmployeeReportPage`)
3. Laporan Payroll (`PayrollReportPage`)
Seluruh proses export dijalankan asinkron melalui `hr-worker`.

## Referensi
- Halaman terkait: `src/main/pages/payroll/PayrollProcessDetailPage.tsx`, `src/main/pages/employees/EmployeeReportPage.tsx`, `src/main/pages/payroll/PayrollReportPage.tsx`
- Pola referensi: `src/main/pages/attendance/AttendanceReportPage.tsx` (`SE-121`)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — pola tombol Export Excel (`FileSpreadsheet` + toast progress + download via worker) sudah baku di `AttendanceReportPage` | Gunakan pola yang konsisten dengan `AttendanceReportPage` (`SE-121`) dan `report_export_worker.py` (`SE-088`) | kode & `SE-121` |

<!-- Level: standar — Penambahan aksi Export Excel pada 3 halaman existing + spesifikasi struktur sheet worker. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-038 | done | UI-035 disetujui |
| 2 | Software Engineer | SE-167 / SE-115 | done | FE + BE + Worker |

Jalur: Penambahan fitur UI + Backend + Worker · Level: standar · Mode: lanjut-terus
Dilewati: QC (diabaikan sesuai `.agent/memory/project.md`)

## Kriteria Selesai
- [x] Spesifikasi `UI-035` tertulis di `docs/design/UI-035-export-excel-payroll-laporan.md` dan terdaftar di `docs/design/_index.md`.
- [x] Mencakup penempatan tombol, semua state (default, hover, loading, disabled), microcopy, aksesibilitas, dan struktur kolom/sheet Excel.
- [x] Tidak ada file code yang diubah oleh Designer.
- [x] Tiket SE dibuat (`open`) untuk implementasi lintas FE, BE, dan Worker.

## Checklist Pengerjaan
- [x] Audit UI halaman `PayrollProcessDetailPage`, `EmployeeReportPage`, `PayrollReportPage`, dan pola `AttendanceReportPage`.
- [x] Susun spesifikasi `docs/design/UI-035-export-excel-payroll-laporan.md`.
- [x] Daftarkan `UI-035` di `docs/design/_index.md`.
- [x] Buat tiket SE di `hr-frontend` (`SE-167`) dan `hr-backend` (`SE-115`), lalu tutup `DES-038`.

## Log Progres
- 2026-12-15 09:20 — `UI-035` selesai & terdaftar di `docs/design/_index.md`. Tiket `SE-167` & `SE-115` dibuat. `DES-038` ditutup `done`.
- 2026-12-15 09:18 — Tiket dibuat (`in-progress`), Level: standar. Audit UI 3 halaman target & pola `AttendanceReportPage` selesai.

## Hasil
- Ringkasan: Spesifikasi `UI-035` untuk tombol Export Excel di `PayrollProcessDetailPage`, `EmployeeReportPage`, dan `PayrollReportPage` beserta struktur sheet Excel `hr-worker` selesai disusun.
- Artefak: `docs/design/UI-035-export-excel-payroll-laporan.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `SE-167` (hr-frontend) & `SE-115` (hr-backend + hr-worker)
