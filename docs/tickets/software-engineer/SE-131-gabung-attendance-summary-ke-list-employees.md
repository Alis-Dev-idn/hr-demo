# SE-131: Gabung Preview Hari Hadir ke `listEmployeesApi` pada `PayrollProcessForm`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-13 |
| Update | 2026-12-13 05:31 |

## Tugas
Menghentikan pemanggilan terpisah `GET /api/payroll/attendance-summary?employeeIds=...` dari `PayrollProcessForm` dengan memanfaatkan parameter opsional `includeAttendanceSummary`, `cutoffStartDate`, dan `cutoffEndDate` pada `listEmployeesApi`.

## Referensi
- Tiket terkait: [SE-130](SE-130-preview-hadir-payroll-dan-title-navbar-detail.md)
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-094-include-attendance-summary-list-employees.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-13 | Pakai path baru atau query switch di list? | Gunakan query switch opsional pada `GET /api/employees` | user + delegasi |

<!-- Level: standar — perubahan fullstack kecil pada schema/api client dan PayrollProcessForm -->

## Kriteria Selesai
- [x] `employeeDtoSchema` dan `listEmployeesApi` mendukung `attendanceSummary` dan parameter `includeAttendanceSummary`, `cutoffStartDate`, `cutoffEndDate`.
- [x] `PayrollProcessForm` hanya melakukan 1x query per halaman (`listEmployeesApi`) tanpa memanggil `getPayrollAttendanceSummaryApi` dengan `employeeIds` panjang.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah `attendanceSummary` opsional pada `employeeDtoSchema` di `src/features/employees/employees.schema.ts`.
- [x] Tambah opsi `includeAttendanceSummary`, `cutoffStartDate`, `cutoffEndDate` pada `listEmployeesApi` di `src/features/employees/employees.api.ts`.
- [x] Perbarui `PayrollProcessForm.tsx` agar mengambil `attendanceSummary` langsung dari `listEmployeesApi` dan menghapus `useEffect` `getPayrollAttendanceSummaryApi`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-13 05:31 — Typecheck & build lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup `done` sesuai `project.md`.
- 2026-12-13 05:27 — Tiket dibuat dari permintaan langsung user (`alur: bug / fullstack`, `level: standar`).

## Hasil
- Ringkasan: Menggabungkan pengambilan `attendanceSummary` ke `listEmployeesApi` pada `PayrollProcessForm` dan menghapus pemanggilan terpisah `getPayrollAttendanceSummaryApi`.
- Artefak: `src/features/employees/employees.schema.ts`, `src/features/employees/employees.api.ts`, `src/features/payroll/PayrollProcessForm.tsx`, `docs/CHANGELOG.md`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
