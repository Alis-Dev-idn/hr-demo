# SE-142: Sinkronkan Filter Departemen Tabel Pegawai Saat Departemen Utama Dipilih

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-141 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 12:05 |

## Tugas
Memperbaiki bug pada `ApprovalSettingsPage.tsx`: ketika mode aktif berada pada `Pegawai` dan user mengganti pilihan **Departemen** di bar atas (`selectedDeptId`), list tabel pegawai tidak ikut diperbarui karena `empFilterDeptId` tidak tersinkron dengan `selectedDeptId`.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-141](SE-141-poles-ui-approval-wrap-filter-search-dan-bug-dept.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — sinkronisasi `empFilterDeptId` ke `selectedDeptId` saat inisialisasi & ganti departemen (tetap bisa diubah ke `Semua Departemen` lewat tombol `Filter`). | Langsung dikerjakan dengan level `mini` | user |

<!-- Level: mini — sinkronisasi state filter departemen tabel pegawai saat departemen utama berubah -->

## Kriteria Selesai
- [x] Saat load awal dan saat `selectedDeptId` diganti, `empFilterDeptId` otomatis mengikuti `selectedDeptId` (dan `empFilterPosId` direset) sehingga tabel pegawai langsung memuat data departemen terpilih.
- [x] Tombol `Filter` tetap memungkinkan user memilih `"Semua Departemen"` atau departemen lain untuk approver lintas departemen.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Sinkronkan `empFilterDeptId` di `loadData` dan `handleSelectDepartment`, serta reset posisi scroll tabel saat fetch halaman 1.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-14 12:05 — Sinkronisasi `empFilterDeptId` dengan `selectedDeptId` selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 12:00 — Tiket dibuat dari laporan bug user (`kelas: fe`, `level: mini`).

## Hasil
- Tujuan: Memastikan list tabel pegawai langsung ter-update mengikuti departemen yang dipilih di bar atas.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` — menyinkronkan `empFilterDeptId` ke `initialDeptId`/`deptId` pada `loadData` dan `handleSelectDepartment`, mereset `empFilterPosId`, dan mengembalikan scroll tabel ke atas saat fetch halaman 1.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (620ms). Global `npm.cmd run typecheck` masih gagal pada file lain di luar scope (`SE-137`).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-142`, `docs/tickets/_index.md`.
- Commit/versi: belum di-commit karena `npm.cmd run typecheck` global belum hijau (error pre-existing `SE-137`).
- Area berisiko untuk reviewer: -
- Keputusan & asumsi: Default filter departemen tabel pegawai mengikuti departemen terpilih di atas, dan user tetap dapat memilih `"Semua Departemen"` atau departemen lain lewat tombol `Filter`.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
