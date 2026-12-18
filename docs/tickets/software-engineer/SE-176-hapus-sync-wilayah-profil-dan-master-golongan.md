# SE-176: Hapus Sync Wilayah dari Profil & UI Master Golongan (Jabatan + Pegawai)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 06:55 |

## Tugas
1. Menghilangkan fitur/tombol sinkronisasi data wilayah dari menu profil (`CompanyProfilePage.tsx`), sehingga hanya tersedia di Master Data (`RegionMasterTab.tsx`).
2. Menambahkan tab & CRUD Master Golongan di `MasterDataPage.tsx`, menyandingkannya sebagai pilihan Golongan default pada Master Jabatan, serta mengintegrasikannya ke Form Pegawai (`EmployeesPage.tsx`), Detail Pegawai (`EmployeeDetailPage.tsx`), dan tampilan read-only Profil Saya (`MyEmployeeProfilePage.tsx`).

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-130-master-golongan-dan-wilayah-master-data.md`
- Kode terkait: `CompanyProfilePage.tsx`, `MasterDataPage.tsx`, `EmployeesPage.tsx`, `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Field pada Master Golongan | Nama golongan, keterangan opsional, status aktif, kode `GOL0000001` auto-generate. | user |
| 2026-12-16 | Relasi Master Golongan dengan Jabatan | Setiap Jabatan dapat memilih 1 Golongan default (`gradeId` opsional), otomatis mengisi Golongan saat Jabatan dipilih di form pegawai. | user |
| 2026-12-16 | Perlakuan field `rankGrade` pada Pegawai & Profil | Pakai `gradeId` di Form & Detail Pegawai, tampilkan read-only di Profil Saya, dan sinkronkan nama golongan ke `rankGrade`. | user |

<!-- Level: standar — perubahan UI lintas halaman settings, pegawai, dan profil -->

## Kriteria Selesai
- [x] `CompanyProfilePage.tsx` tidak lagi menampilkan tombol/modal sinkronisasi wilayah; sinkronisasi wilayah hanya ada di `MasterDataPage.tsx` (`RegionMasterTab.tsx`).
- [x] `MasterDataPage.tsx` memiliki tab **Golongan** dengan CRUD lengkap dan pilihan **Golongan** pada form/daftar **Jabatan**.
- [x] `EmployeesPage.tsx` & `EmployeeDetailPage.tsx` menggunakan `<Select>` Master Golongan (`gradeId`) dengan auto-fill dari Jabatan yang dipilih.
- [x] `MyEmployeeProfilePage.tsx` menampilkan info Golongan pegawai secara read-only.
- [x] File yang diubah bebas error TypeScript dan `vite build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Hapus UI sinkronisasi wilayah dari `CompanyProfilePage.tsx`
- [x] Tambah schema & API Master Golongan di `settings.schema.ts` & `settings.api.ts`
- [x] Tambah tab Golongan & integrasi Golongan pada Jabatan di `MasterDataPage.tsx`
- [x] Update tipe/schema/helper pegawai & integrasikan Select Golongan di `EmployeesPage.tsx`, `EmployeeDetailPage.tsx`, dan tampilan read-only di `MyEmployeeProfilePage.tsx`
- [x] Verifikasi `tsc --noEmit` (0 error pada seluruh file yang disentuh; error prapembuatan hanya pada file `src/test/**` & file lain milik `SE-137`) & `vite build` lulus 0 error
- [x] Update `CHANGELOG.md`, cek `route-map.md`, tutup tiket, & commit

## Log Progres
- 2026-12-16 06:55 — Implementasi UI hapus sync wilayah dari profil & Master Golongan (Master Data, Jabatan, Pegawai, Profil Saya) selesai; `vite build` lulus; dokumen diperbarui dan tiket ditutup `done`.
- 2026-12-16 06:45 — Level: standar — tiket dibuat `in-progress` setelah klarifikasi user.

## Hasil
- Tujuan: Menghilangkan sinkronisasi wilayah dari menu profil dan menambahkan Master Golongan pada Master Data, Jabatan, Pegawai, dan Profil Saya.
- Kelas perubahan: fe
- Perubahan: `CompanyProfilePage.tsx`, `MasterDataPage.tsx`, `settings.schema.ts`, `settings.api.ts`, `employee.types.ts`, `employees.schema.ts`, `employee-form.helper.ts`, `EmployeesPage.tsx`, `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (587ms); `npm.cmd run typecheck` → 0 error pada seluruh file yang disentuh (terdapat error prapembuatan pada `src/test/**` & file lain di luar scope dari tiket `SE-137`).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
