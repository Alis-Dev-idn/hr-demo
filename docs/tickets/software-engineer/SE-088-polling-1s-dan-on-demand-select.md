# SE-088: Polling Worker 1 Detik, Adaptasi File ID Upload, On-Demand Input Select, & UI Riwayat Dump

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:15 |

## Tugas
1. Sesuaikan polling status worker (`pollAsyncJobUntilDone`) dari 600ms menjadi 1000ms (1 detik).
2. Sesuaikan konsumsi response upload (`fileId`, `fileName`, `mimeType`, `size` + akses via `/api/files/:fileId`) agar selaras dengan kontrak `hr-backend` (`SE-067`).
3. Perbaiki bug double-fetch pada `AsyncSelect` dan ubah pemuatan data master `<Select>`/`<MultiSelect>` (Departemen, Jabatan, Lokasi, Role) agar berjalan **on-demand** saat dropdown dibuka.
4. Tambahkan UI Pengaturan Backup Otomatis & tabel Riwayat Backup/Dump (maks. 10, unduh & hapus) di `DataDumpPage`.

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-067-sanitasi-path-upload-dan-doc-kube-realtime.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Solusi polling worker | Polling 1000ms (1 detik) + dokumentasi solusi Kubernetes di `.md` | user |
| 2026-12-11 | Cakupan optimasi on-demand input select | Perbaiki double-fetch `AsyncSelect` + ubah `<Select>` master data menjadi on-demand | user |

## Kriteria Selesai
- [x] `pollAsyncJobUntilDone` menggunakan interval `1000` ms.
- [x] Upload/preview di frontend menggunakan `fileId` / `/api/files/:fileId`.
- [x] `AsyncSelect` bebas double-fetch dan `<Select>` master data di halaman terkait memuat opsi on-demand saat dibuka.
- [x] `DataDumpPage` menampilkan Pengaturan Backup Otomatis dan Riwayat Backup/Dump (maks. 10).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Ubah polling interval di `src/features/jobs/jobs.api.ts` menjadi `1000` ms.
- [x] Sesuaikan upload API & halaman pemakainya ke `fileId` / `/api/files/:fileId`.
- [x] Perbaiki `AsyncSelect.tsx`, tambah `onMenuOpen` + `isLoading` di `Select.tsx`, buat `useOnDemandList`, dan terapkan di `AttendanceReportPage`, `ContractsPage`, `EmployeesPage`, `EmployeeDetailPage`, dan `PromotionsPage`.
- [x] Tambah UI Riwayat Backup/Dump & Jadwal Otomatis di `DataDumpPage.tsx` & `dataDump.api.ts`.
- [x] Verifikasi `typecheck` & `build` lulus.

## Log Progres
- 2026-12-11 16:15 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup `done` sesuai `project.md`.
- 2026-12-11 16:05 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Polling worker 1 detik, adaptasi `fileId` upload, on-demand select, dan UI riwayat/jadwal dump.
- Kelas perubahan: fe
- Perubahan:
  - `src/features/jobs/jobs.api.ts`, `src/features/employees/employees.api.ts`, `src/features/users/users.api.ts`, `src/features/settings/settings.api.ts`, `src/pages/ContractsPage.tsx`, `src/pages/EmployeeDocumentsPage.tsx`
  - `src/components/atoms/AsyncSelect.tsx`, `src/components/atoms/Select.tsx`, `src/lib/use-on-demand-list.ts`, `src/pages/AttendanceReportPage.tsx`, `src/pages/EmployeesPage.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/PromotionsPage.tsx`
  - `src/features/data-dump/dataDump.api.ts`, `src/pages/DataDumpPage.tsx`
- Verifikasi: `npm.cmd run typecheck` → 0 error; `npm.cmd run build` → `vite build` sukses (`dist/`).
- Dokumen diperbarui: `docs/CHANGELOG.md`, tiket & `_index.md`.
- Handoff: Ditutup oleh Software Engineer: unit test & tahap QC dilewati sesuai `.agent/memory/project.md`, typecheck & build hijau.
