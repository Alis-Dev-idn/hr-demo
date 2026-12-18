# SE-064: Revisi Tampilan Preview Import (Lebih Lebar, Tab Pemetaan Jabatan, & Kolom `No.` Urut)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-063 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:30 |

## Tugas
Perlebar modal preview import (`size="2xl"`), pisahkan tab `Preview Data` dan `Pemetaan Jabatan` menggunakan komponen `<Tabs>` pada `EmployeeExcelImportModal`, serta ubah kolom nomor pada import pegawai & absensi menjadi `No.` dengan urutan data (`1, 2, 3, ...`) bukan nomor baris Excel.

## Referensi
- `src/components/organisms/Modal.tsx`
- `src/features/employees/EmployeeExcelImportModal.tsx`
- `src/features/attendance/AttendanceExcelImportModal.tsx`

<!-- Level: standar — revisi UI modal import -->

## Kriteria Selesai
- [x] `Modal` mendukung `size="2xl"` (`max-w-[92vw] 2xl:max-w-7xl`), dan `EmployeeExcelImportModal` serta `AttendanceExcelImportModal` memakainya saat `step === 'preview'`.
- [x] `EmployeeExcelImportModal` memisahkan `Preview Data` dan `Pemetaan Jabatan` dengan `<Tabs variant="segmented" />`.
- [x] Kolom nomor pada `EmployeeExcelImportModal` dan `AttendanceExcelImportModal` berjudul `No.` dan menampilkan urutan data (`idx + 1`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah varian `2xl` pada `Modal.tsx`
- [x] Update `EmployeeExcelImportModal.tsx` (lebar `2xl`, `<Tabs>` Preview Data vs Pemetaan Jabatan, kolom `No.` urut `idx + 1`)
- [x] Update `AttendanceExcelImportModal.tsx` (lebar `2xl`, kolom `No.` urut `idx + 1`)
- [x] Verifikasi `typecheck` & `build` dan update `CHANGELOG.md`

## Log Progres
- 2026-12-10 11:30 — `typecheck` & `build` lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup oleh SE sesuai `project.md`.
- 2026-12-10 11:30 — Tiket dibuat (panggilan langsung user, level `standar`), status `in-progress`.

## Hasil
- Tujuan: Memperlebar modal preview import, memisahkan tab `Preview Data` dan `Pemetaan Jabatan`, serta menampilkan kolom `No.` urut (`1..N`).
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/Modal.tsx`, `src/features/employees/EmployeeExcelImportModal.tsx`, `src/features/attendance/AttendanceExcelImportModal.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
