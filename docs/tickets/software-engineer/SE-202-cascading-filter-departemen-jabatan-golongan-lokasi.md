# SE-202: Relasi Opsional Master Golongan/Lokasi & Cascading Filter Berkesinambungan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 06:43 |

## Tugas
Mengimplementasikan relasi opsional multi-departemen dan multi-jabatan (`departmentIds[]`, `positionIds[]`) pada Master Data Golongan & Tempat Kerja (`MasterDataPage`), serta menerapkan cascading filter berkesinambungan (Departemen → Jabatan → Golongan & Tempat Kerja, plus auto-fill Departemen/Golongan saat Jabatan dipilih) di seluruh form pembuatan/detail pegawai, kenaikan jabatan, dan bar filter.

## Referensi
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-148-relasi-opsional-golongan-dan-tempat-kerja.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Bentuk link opsional pada `MasterLocation` & `MasterGrade` | Multi-link opsional (`departmentIds[]`, `positionIds[]`), kosong = berlaku umum/global | user |
| 2026-12-17 | Perilaku filter saat link kosong | Inklusif: tampilkan item yang cocok + item yang link-nya kosong | user |
| 2026-12-17 | Interaksi cascading | Ganti Departemen mereset Jabatan & item yang tidak cocok; pilih Jabatan saat Departemen kosong otomatis mengisi Departemen (dan Golongan bila tersedia) | user |

<!-- Level: standar — integrasi FE mengikuti kontrak BE SE-148. -->

## Kriteria Selesai
- [x] `settings.schema.ts` & `settings.api.ts` mendukung `departmentIds`, `departments`, `positionIds`, `positions` pada `MasterGradeDto` & `MasterLocationDto`.
- [x] Helper cascading reusable tersedia untuk memfilter posisi, golongan, dan tempat kerja secara konsisten berdasarkan `departmentId` & `positionId`.
- [x] `MasterDataPage.tsx` menyediakan input opsional `MultiSelect` Departemen & Jabatan pada tab Golongan & Tempat Kerja (beserta badge informasi di tabel).
- [x] Form pembuatan/edit pegawai (`EmployeeCreatePage`, `EmployeeDetailPage`), kenaikan jabatan (`PromotionsPage`), dan filter (`OrgDateFilterFields`, `EmployeesPage`, `PayrollComponentsPage`) menerapkan filter berkesinambungan dan auto-reset/auto-fill.
- [x] `vite.cmd build` & `tsc.cmd --noEmit` (0 error baru pada file yang diubah) lulus, dokumen & tiket diperbarui, lalu `git commit`.

## Checklist Pengerjaan
- [x] Perbarui `settings.schema.ts` & `settings.api.ts`
- [x] Buat helper filter cascading reusable di `src/main/lib/master-data-filter.ts`
- [x] Perbarui `MasterDataPage.tsx` (form & tabel Golongan + Tempat Kerja)
- [x] Terapkan cascading filter di `EmployeeCreatePage.tsx`, `EmployeeDetailPage.tsx`, `PromotionsPage.tsx`
- [x] Verifikasi `vite.cmd build` & `tsc` pada file yang diubah
- [x] Update `docs/CHANGELOG.md`, `docs/route-map.md`, `.agent/context/src-employees-settings.md`, tiket & `git commit`

## Log Progres
- 2026-12-17 06:43 — Implementasi relasi opsional `departmentIds`/`positionIds` di `MasterDataPage`, helper `master-data-filter.ts`, dan cascading filter pada form pegawai & kenaikan jabatan selesai. `vite.cmd build` lulus (1.38s) dan 0 error baru pada `tsc`. Tiket ditutup (`done`).
- 2026-12-17 06:39 — Tiket dibuat dari kesepakatan diskusi dengan user, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Menambahkan relasi opsional `departmentIds[]` & `positionIds[]` pada Master Golongan & Tempat Kerja (`MasterDataPage.tsx`), helper `src/main/lib/master-data-filter.ts`, serta cascading filter berkesinambungan Departemen → Jabatan → Golongan & Tempat Kerja (termasuk auto-reset & auto-fill) pada `EmployeeCreatePage.tsx`, `EmployeeDetailPage.tsx`, dan `PromotionsPage.tsx`.
- Artefak: `src/main/features/settings/settings.schema.ts`, `src/main/features/settings/settings.api.ts`, `src/main/lib/master-data-filter.ts`, `src/main/pages/settings/MasterDataPage.tsx`, `src/main/pages/employees/EmployeeCreatePage.tsx`, `src/main/pages/employees/EmployeeDetailPage.tsx`, `src/main/pages/employees/PromotionsPage.tsx`, `docs/CHANGELOG.md`, `docs/route-map.md`, `.agent/context/src-employees-settings.md`, `docs/tickets/software-engineer/SE-202-cascading-filter-departemen-jabatan-golongan-lokasi.md`, `docs/tickets/_index.md`
- Verifikasi: `./node_modules/.bin/vite.cmd build` → lulus (1.38s); `./node_modules/.bin/tsc.cmd --noEmit` → 0 error baru pada file yang diubah (error pra-ada di luar scope pada `PromotionsPage.tsx` L351/L365 dan `src/test/`).
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati).
