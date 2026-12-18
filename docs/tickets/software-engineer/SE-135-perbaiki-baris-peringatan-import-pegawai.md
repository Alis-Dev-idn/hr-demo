# SE-135: Tampilkan Peringatan Baris & Popup Perbaiki Data Bermasalah pada Import Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-13 |
| Update | 2026-12-13 06:28 |

## Tugas
Memperjelas baris bermasalah pada `EmployeeExcelImportModal.tsx`:
1. Menampilkan banner peringatan bila ada data yang bermasalah (`warnings`).
2. Menandai baris bermasalah secara visual di tabel (highlight + badge/teks peringatan).
3. Menambahkan kolom **Aksi** dengan tombol **Perbaiki** yang membuka popup modal untuk mengatur `NIP`, `Bagian/Departemen`, dan `Jabatan`, lalu mengirimkan `rowOverrides` saat apply.

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-101-row-overrides-import-pegawai.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-13 | Mekanisme perbaikan baris bermasalah | Tombol aksi `Perbaiki` per baris yang membuka popup modal untuk set `NIP`, `Bagian`, & `Jabatan` | user |

<!-- Level: standar — UI highlight peringatan + popup edit baris & kirim rowOverrides -->

## Kriteria Selesai
- [x] `EmployeeExcelImportModal.tsx` menampilkan banner peringatan jika ada data bermasalah.
- [x] Baris dengan `warnings` ditandai jelas di tabel beserta daftar peringatannya dan tombol aksi `Perbaiki`.
- [x] Popup modal perbaikan dapat mengubah `NIP`, `Bagian`, dan `Jabatan` baris, memperbarui preview lokal, dan mengirim `rowOverrides` ke `applyEmployeeImportApi`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah `rowOverrides` pada `applyEmployeeImportApi` (`src/features/employees/employees.api.ts`).
- [x] Tambah banner peringatan, highlight & badge warning di tabel, kolom `Aksi` (`Perbaiki`), serta modal popup perbaikan baris di `src/features/employees/EmployeeExcelImportModal.tsx`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error, lalu update `docs/CHANGELOG.md`.

## Log Progres
- 2026-12-13 06:28 — Typecheck & build lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup `done`.
- 2026-12-13 06:24 — Tiket dibuat dari permintaan langsung user (`alur: feature`, `level: standar`).

## Hasil
- Ringkasan: Menambahkan penanda visual peringatan, banner peringatan, kolom aksi `Perbaiki`, dan modal popup perbaikan baris di `EmployeeExcelImportModal.tsx`.
- Artefak: `src/features/employees/employees.api.ts`, `src/features/employees/EmployeeExcelImportModal.tsx`, `docs/CHANGELOG.md`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
