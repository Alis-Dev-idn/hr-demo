# SE-110: Halaman Khusus Buat & Detail/Edit Payroll + Halaman Import Absensi & Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:45 |

## Tugas
1. Memindahkan **Buat Proses Payroll** ke halaman baru (`/payroll/process/new`) dengan auto-sync tanggal cut-off saat bulan/tahun berubah serta filter **Departemen** & **Jabatan** pada pemilihan Target Pegawai dan Penanggung Jawab (Supervisor).
2. Memindahkan **Detail Proses Payroll** ke halaman baru (`/payroll/process/:id`) yang menampilkan informasi periode, opsi **Edit** (form penuh seperti halaman buat), daftar slip pegawai, dan **Preview Slip Gaji** tetap menggunakan popup (`Modal`).
3. Memindahkan **Import Pegawai** (`/employees/import`) dan **Import Absensi** (`/attendance/import`) dari popup modal ke halaman baru.

## Kriteria Selesai
- [x] Buat Payroll berada di `/payroll/process/new`, auto-sync cut-off dengan bulan/tahun, serta filter departemen & jabatan pada target pegawai dan penanggung jawab.
- [x] Detail Payroll berada di `/payroll/process/:id` dengan info periode, mode Edit, dan popup preview slip.
- [x] Import Pegawai dan Import Absensi berada di halaman khusus (`/employees/import` & `/attendance/import`).
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `payroll.schema.ts` & `payroll.api.ts` untuk `updatePayrollRunApi` dan field target/supervisor.
- [x] Buat `PayrollProcessFormPage.tsx` (reusable untuk Buat & Edit), `PayrollProcessDetailPage.tsx`, update `PayrollProcessPage.tsx`.
- [x] Buat `EmployeeImportPage.tsx` & `AttendanceImportPage.tsx`, update `EmployeesPage.tsx` & `AttendanceLogPage.tsx`.
- [x] Daftarkan route di `App.tsx`, verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:45 — Level: standar — konversi popup menjadi halaman khusus + filter & auto-cutoff. Tiket dibuat `in-progress`.
- 2026-12-12 08:05 — Halaman Buat/Detail/Edit Payroll (`/payroll/process/new`, `/payroll/process/:id`) dan halaman Import Pegawai/Absensi (`/employees/import`, `/attendance/import`) selesai. `typecheck` & `build` lulus 0 error.

## Hasil
- Ringkasan: Proses buat/detail/edit payroll serta import pegawai dan absensi kini menggunakan halaman khusus dengan filter departemen/jabatan dan auto-sync tanggal cut-off, sedangkan preview slip gaji tetap menggunakan popup.
