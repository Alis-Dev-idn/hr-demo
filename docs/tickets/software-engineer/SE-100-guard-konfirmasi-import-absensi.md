# SE-100: Peringatan Mapping & Guard Konfirmasi pada Import Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:32 |

## Tugas
Menambahkan banner peringatan di modal preview import absensi (`AttendanceExcelImportModal.tsx`) ketika masih ada pegawai yang belum cocok/perlu mapping atau belum memiliki akun user, serta menambahkan `ConfirmDialog` guard sebelum menerapkan import jika masih terdapat data bermasalah.

## Kriteria Selesai
- [x] `AlertBanner` peringatan tampil saat masih ada data `unmatched` atau `no_user_account`, lengkap dengan pintasan filter `Perlu Mapping`.
- [x] Klik "Terapkan & Simpan Absensi" membuka `ConfirmDialog` konfirmasi jumlah data yang perlu diperbaiki jika masih ada masalah.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `AttendanceExcelImportModal.tsx` (peringatan, confirm guard, dan `isFetchingRef` deduplikasi).
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:36 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:32 — Level: mini — penambahan warning banner & confirm guard di `AttendanceExcelImportModal.tsx`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Menambahkan `AlertBanner` peringatan (beserta tombol pintas `Lihat Perlu Mapping`) saat ada data `unmatched`/`no_user_account`, `ConfirmDialog` konfirmasi sebelum apply jika masih ada data bermasalah, serta synchronous `isFetchingRef` + deduplikasi `rowNumber` pada scroll preview absensi.
- Artefak: `src/features/attendance/AttendanceExcelImportModal.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
