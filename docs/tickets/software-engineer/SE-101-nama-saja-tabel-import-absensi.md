# SE-101: Tampilkan Nama Saja pada Tabel & Pemetaan Import Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:40 |

## Tugas
Mengubah header kolom "Nama di Excel" menjadi "Nama" pada tabel preview import absensi (`AttendanceExcelImportModal.tsx`), menghapus akhiran pola `(nomor)` pada tampilan nama Excel maupun label dropdown pemetaan pegawai (`nameOnly: true` di `loadEmployeeSelectOptions`).

## Kriteria Selesai
- [x] Header kolom menjadi `Nama`, tampilan nama Excel tanpa pola `(nomor)`, dan dropdown pemetaan menampilkan nama pegawai saja.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Tambah opsi `nameOnly?: boolean` di `src/lib/async-options.ts`.
- [x] Update `src/features/attendance/AttendanceExcelImportModal.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:42 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:40 — Level: mini — pembersihan tampilan nama pada tabel & select import absensi. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Header kolom tabel preview import absensi diubah menjadi `Nama`, akhiran pola `(nomor)` pada nama Excel maupun label dropdown `Pemetaan Pegawai` dihilangkan (`nameOnly: true`).
- Artefak: `src/features/attendance/AttendanceExcelImportModal.tsx`, `src/lib/async-options.ts`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
