# SE-093: Preview Slip Gaji Sesuai Contoh, Download PDF via Worker, Nama Pegawai+User Absensi, & Gabung Menu Payroll

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 17:35 |

## Tugas
1. Perbarui preview Slip Gaji (`PayrollPayslipsPage` & `PayrollProcessPage` struk) agar sesuai gambar contoh (Header perusahaan + logo + NPWP/telp, info pegawai 2 kolom, A. Komponen Pendapatan & B. Komponen Potongan, Penerimaan Bersih + Terbilang, Tanda tangan Karyawan & Supervisor), dan tombol **Download PDF** memanggil worker job `POST /api/payroll/payslips/:id/export-pdf` + polling 1s + download.
2. Tambah pilihan opsional Supervisor (`AsyncSelect` pegawai) pada modal Buat Proses Payroll (`PayrollProcessPage`).
3. Pada `AttendanceLogPage`, tampilkan **Nama Pegawai** diikuti `@username` (sama seperti list pegawai).
4. Gabungkan menu Sidebar `Proses Payroll` (`301`) dan `Approval Payroll` (`307`) menjadi 1 menu `Payroll` (`/payroll/process`) dengan Tab `Proses Payroll` & `Approval Payroll` (permission role `301` & `307` tetap terpisah).

## Kriteria Selesai
- [x] Preview Slip Gaji sesuai contoh & Download PDF berjalan via worker.
- [x] Kolom pegawai di `AttendanceLogPage` menampilkan `fullName` + `@username`.
- [x] Sidebar hanya memiliki 1 menu `Payroll` yang memuat Tab Proses Payroll (`301`) & Approval Payroll (`307`).
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-11 17:26 — Tiket dibuat (`in-progress`), Level: standar.
- 2026-12-11 17:35 — Selesai (`done`). `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) lulus 0 error.
