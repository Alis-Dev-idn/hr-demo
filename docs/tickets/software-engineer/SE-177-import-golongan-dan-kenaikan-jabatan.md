# SE-177: Atur Golongan di Import Pegawai & Golongan pada Kenaikan Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-176 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 07:05 |

## Tugas
1. Menambahkan pengaturan & tampilan Golongan pada halaman/modal Import Pegawai (`EmployeeExcelImportModal.tsx`): ringkasan `Golongan Baru`, badge status baru pada preview, ubah Golongan per baris (`rowOverrides`), serta opsi Golongan pada pemetaan jabatan baru.
2. Menambahkan field & tampilan Golongan pada halaman Kenaikan Jabatan (`PromotionsPage.tsx`), dengan aturan: jika jabatan tujuan memiliki golongan default maka digunakan, jika tidak (opsional) maka otomatis memakai/mempertahankan golongan yang dimiliki pegawai.

## Referensi
- Tiket terkait: [SE-176](SE-176-hapus-sync-wilayah-profil-dan-master-golongan.md), `hr-backend/docs/tickets/software-engineer/SE-131-import-golongan-dan-kenaikan-jabatan.md`
- Kode terkait: `EmployeeExcelImportModal.tsx`, `PromotionsPage.tsx`, `promotions.api.ts`, `employees.api.ts`, `employee.types.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Aturan golongan pada kenaikan jabatan | Golongan di jabatan bersifat opsional; jika jabatan tujuan tidak memiliki golongan, otomatis fallback/pakai golongan yang dimiliki pegawai. | user |

<!-- Level: standar — pembaruan UI Import Pegawai & Kenaikan Jabatan -->

## Kriteria Selesai
- [x] `EmployeeExcelImportModal.tsx` menampilkan jumlah `Golongan Baru`, badge baru pada preview, pengaturan Golongan di edit baris, dan opsi Golongan di pemetaan jabatan baru.
- [x] `PromotionsPage.tsx` menampilkan transisi Golongan, menyediakan `<Select>` Golongan Tujuan, dan menerapkan fallback ke Golongan milik pegawai bila Jabatan Tujuan tidak memiliki Golongan.
- [x] File yang disentuh bebas error TypeScript baru dan `vite build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `employee.types.ts` & `employees.api.ts` untuk `gradeIsNew`, `missingMasters.grades`, `rowOverrides.rankGrade`, & `positionMappings[].gradeName`
- [x] Update `EmployeeExcelImportModal.tsx` untuk menampilkan & mengatur Golongan saat import
- [x] Update `promotions.api.ts` & `PromotionsPage.tsx` untuk Golongan pada kenaikan jabatan
- [x] Verifikasi `vite build` & `typecheck` pada file yang disentuh
- [x] Update `docs/CHANGELOG.md`, cek `docs/route-map.md`, tutup tiket, & commit

## Log Progres
- 2026-12-16 07:05 — Implementasi UI pengaturan Golongan pada Import Pegawai & Kenaikan Jabatan selesai; `vite build` lulus; tiket ditutup `done`.
- 2026-12-16 06:45 — Level: standar — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menambahkan pengaturan Golongan di Import Pegawai dan Golongan pada Kenaikan Jabatan dengan fallback ke golongan pegawai.
- Kelas perubahan: fe
- Perubahan: `employee.types.ts`, `employees.api.ts`, `EmployeeExcelImportModal.tsx`, `promotion.types.ts`, `PromotionsPage.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (593ms); tidak ada error TypeScript baru dari perubahan di file yang disentuh.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
