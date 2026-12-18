# SE-065: Bulk Select Pemetaan Jabatan (`Custom`) & Perbaikan Infinite Scroll Preview Import

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-064 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:34 |

## Tugas
Menambahkan `<Select>` bulk apply (Departemen & Role Default) pada tab `Pemetaan Jabatan` di `EmployeeExcelImportModal` yang otomatis berubah ke `Custom` bila salah satu baris diubah, serta memperbaiki bug infinite scroll (`IntersectionObserver` + `onScroll` fallback) pada preview `EmployeeExcelImportModal` dan `AttendanceExcelImportModal`.

## Referensi
- `src/features/employees/EmployeeExcelImportModal.tsx`
- `src/features/attendance/AttendanceExcelImportModal.tsx`

<!-- Level: standar — fitur bulk select + perbaikan bug infinite scroll -->

## Kriteria Selesai
- [x] Tab `Pemetaan Jabatan` memiliki `<Select>` "Terapkan Semua Departemen" dan "Terapkan Semua Role Default" yang mengisi seluruh jabatan, dan otomatis menampilkan `— Custom —` ketika ada baris yang nilainya berbeda.
- [x] Infinite scroll di `EmployeeExcelImportModal` dan `AttendanceExcelImportModal` menggunakan `root: scrollContainerRef.current`, `rootMargin: '120px'`, `threshold: 0`, `previewTab` di deps, serta `onScroll` fallback sehingga halaman berikutnya selalu ter-trigger saat scroll mendekati bawah.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah bulk `<Select>` (`Custom`) & perbaiki infinite scroll di `EmployeeExcelImportModal.tsx`
- [x] Perbaiki infinite scroll di `AttendanceExcelImportModal.tsx`
- [x] Verifikasi `typecheck` & `build` dan update `CHANGELOG.md`

## Log Progres
- 2026-12-10 11:34 — `typecheck` & `build` lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup oleh SE sesuai `project.md`.
- 2026-12-10 11:34 — Tiket dibuat (panggilan langsung user, level `standar`), status `in-progress`.

## Hasil
- Tujuan: Menambah bulk select pemetaan jabatan (`— Custom —` saat diubah sebagian) dan memperbaiki infinite scroll preview import pegawai & absensi.
- Kelas perubahan: fe
- Perubahan: `src/features/employees/EmployeeExcelImportModal.tsx`, `src/features/attendance/AttendanceExcelImportModal.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
