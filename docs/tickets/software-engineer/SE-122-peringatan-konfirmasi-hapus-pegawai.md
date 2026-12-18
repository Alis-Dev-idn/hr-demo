# SE-122: Peringatan Konfirmasi Detail Saat Menghapus Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:28 |

## Tugas
Perjelas dialog konfirmasi (`ConfirmDialog`) saat menghapus pegawai pada `EmployeesPage.tsx` dan `EmployeeDetailPage.tsx` agar menampilkan peringatan lengkap mengenai data terkait yang ikut terhapus/dinonaktifkan sebelum eksekusi.

## Referensi
- Kode terkait: `src/pages/EmployeesPage.tsx`, `src/pages/EmployeeDetailPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-089-cascade-cleanup-delete-employee.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | disetujui langsung oleh user | Tampilkan peringatan eksplisit pada `ConfirmDialog` hapus pegawai | user |

<!-- Level: mini — Pembaruan copy peringatan `ConfirmDialog` di 2 halaman. -->

## Kriteria Selesai
- [x] `ConfirmDialog` hapus pegawai di `EmployeesPage.tsx` dan `EmployeeDetailPage.tsx` menampilkan judul & deskripsi peringatan dampak penghapusan data terkait.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `ConfirmDialog` di `src/pages/EmployeesPage.tsx`.
- [x] Perbarui `ConfirmDialog` di `src/pages/EmployeeDetailPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-122`.

## Log Progres
- 2026-12-12 13:28 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 13:25 — Tiket dibuat (`in-progress`), Level: mini.

## Hasil
- Tujuan: Memberikan peringatan konfirmasi yang jelas sebelum menghapus pegawai beserta data terkaitnya.
- Kelas perubahan: fe
- Perubahan: `src/pages/EmployeesPage.tsx`, `src/pages/EmployeeDetailPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 543ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: peringatan konfirmasi hapus pegawai selesai dan build lulus.
