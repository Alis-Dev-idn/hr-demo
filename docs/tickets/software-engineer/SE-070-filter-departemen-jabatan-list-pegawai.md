# SE-070: Tambah Filter Departemen & Jabatan pada Halaman List Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:19 |

## Tugas
Menambahkan filter `<Select>` Departemen dan Jabatan (cascading: opsi jabatan otomatis terfilter mengikuti departemen yang dipilih) pada `EmployeesPage`, serta meneruskan `positionId` di `listEmployeesApi`.

## Referensi
- `src/features/employees/employees.api.ts`, `src/pages/EmployeesPage.tsx`
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-050-filter-positionid-list-pegawai.md`

<!-- Level: mini — tambah 2 filter Select pada EmployeesPage -->

## Kriteria Selesai
- [x] `listEmployeesApi` mendukung parameter `positionId`.
- [x] `EmployeesPage` menampilkan `<Select>` filter Departemen dan `<Select>` filter Jabatan (terfilter berdasarkan departemen jika dipilih).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-10 13:19 — `typecheck` & `build` lulus 0 error; tiket ditutup oleh SE.
- 2026-12-10 13:19 — Tiket dibuat (panggilan langsung user, level `mini`), status `in-progress`.

## Hasil
- Tujuan: Menambah filter Departemen & Jabatan pada `EmployeesPage`.
- Kelas perubahan: fe
- Perubahan: `src/features/employees/employees.api.ts`, `src/pages/EmployeesPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Handoff: tidak ada — ditutup oleh Software Engineer.
