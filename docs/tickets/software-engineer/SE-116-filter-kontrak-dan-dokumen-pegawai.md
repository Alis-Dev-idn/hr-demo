# SE-116: Tambah Filter Departemen, Jabatan, Search, & Tanggal pada Kontrak dan Dokumen Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:34 |

## Tugas
Tambahkan filter Departemen, Jabatan, Pencarian (`SearchInput`), dan Tanggal (`DatePicker` rentang tanggal) pada halaman `ContractsPage` dan `EmployeeDocumentsPage`. Filter Departemen dan Jabatan hanya ditampilkan apabila pengguna memiliki permission `create` atau `update` pada menu masing-masing.

## Referensi
- Kode terkait: `src/features/employees/employees.schema.ts`, `src/pages/ContractsPage.tsx`, `src/pages/EmployeeDocumentsPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-085-lengkapi-metadata-kontrak-dokumen.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — pola filter di `EmployeesPage.tsx` dan aturan permission eksplisit dari user | Filter Departemen & Jabatan menggunakan `<Select>` on-demand dan hanya tampil bila `canCreate \|\| canUpdate`; Search & Tanggal tampil untuk semua pengguna berhak baca | user & `EmployeesPage.tsx` |

<!-- Level: standar — Penambahan filter lintas 2 halaman + schema DTO. -->

## Kriteria Selesai
- [x] `empRefSchema` dan `employeeDocumentDtoSchema` mendukung `departmentId`, `departmentName`, `positionId`, `positionName`, dan `createdAt`.
- [x] `ContractsPage.tsx` memiliki filter Search, Tanggal (`startDate` rentang dari–sampai), serta Departemen & Jabatan (hanya jika `canCreate || canUpdate`).
- [x] `EmployeeDocumentsPage.tsx` memiliki filter Search, Tanggal (`createdAt` / `expiresAt` rentang dari–sampai), serta Departemen & Jabatan (hanya jika `canCreate || canUpdate`).
- [x] Empty state membedakan antara data benar-benar kosong vs hasil filter kosong (disertai tombol reset filter).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `src/features/employees/employees.schema.ts`.
- [x] Tambah toolbar filter & logika `useMemo` di `src/pages/ContractsPage.tsx`.
- [x] Tambah toolbar filter & logika `useMemo` di `src/pages/EmployeeDocumentsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-116`.

## Log Progres
- 2026-12-12 12:34 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:30 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Menambahkan filter departemen, jabatan, search, dan tanggal pada Kontrak dan Dokumen Pegawai.
- Kelas perubahan: fe
- Perubahan: `src/features/employees/employees.schema.ts`, `src/pages/ContractsPage.tsx`, `src/pages/EmployeeDocumentsPage.tsx`.
- Kontrak/Data: n/a (menyesuaikan field opsional dari `SE-085`).
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules, 773ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: filter kontrak & dokumen pegawai selesai dan build lulus.
