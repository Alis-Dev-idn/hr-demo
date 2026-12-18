# SE-074: Tombol Export Pegawai ke Excel (Worker Job) di Menu Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-055 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:57 |

## Tugas
Menambahkan tombol **Export Excel** di `EmployeesPage.tsx` yang memicu `POST /api/employees/export`, memantau progres job worker, lalu mengunduh file `.xlsx`.

## Kriteria Selesai
- [x] `exportEmployeesExcelApi` ditambahkan di `employees.api.ts`.
- [x] Tombol Export Excel di `EmployeesPage.tsx` berfungsi dengan toast progress & auto-download.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah `exportEmployeesExcelApi` di `employees.api.ts`.
- [x] Tambah tombol Export Excel & handler polling download di `EmployeesPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 13:59 — Implementasi selesai, `typecheck` & `build` lulus 0 error. `SE-074` ditutup `done`.

## Hasil
- Ringkasan: Tombol Export Excel di `EmployeesPage.tsx` selesai diintegrasikan dengan job worker `/api/employees/export` dan polling download otomatis.
- Artefak: `src/features/employees/employees.api.ts`, `src/pages/EmployeesPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
