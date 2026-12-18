# SE-039: Revisi Topbar, Istilah "Absensi", Sembunyi Kolom Pengguna Non-Admin, Jam Fleksibel, & Crop/Compress Avatar

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 11:15 |

## Tugas
1. **Topbar**: Tampilkan judul menu aktif di sisi kiri untuk semua route aplikasi; perlebar area kanan pill profil secara proporsional dan responsif.
2. **Halaman Absensi & Istilah**: Ubah semua istilah "Log Absensi" → "Absensi" (i18n `id.ts` & `en.ts`), dan pada `AttendanceLogPage` sembunyikan kolom Pengguna jika bukan Admin/SuperAdmin.
3. **Aturan Jam Masuk & Jam Fleksibel**: Tambah input Jam Masuk & Jam Pulang default di `SystemRulesPage`, serta switch `Jam Kerja Fleksibel` di `EmployeesPage` & `EmployeeDetailPage`.
4. **Upload, Crop, & Compress Foto Profil**: Tambah modal cropper interaktif (zoom + geser, khusus image) di `ProfilePage` yang meng-crop dan mengompresi gambar ke WebP/JPEG ukuran kecil sebelum dikirim ke `POST /users/me/avatar`, serta tampilkan foto profil di `ProfilePage` & `Topbar`.

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Seluruh 5 poin revisi | Instruksi langsung user | user |

<!-- Level: standar — implementasi UI & integrasi API sesuai SE-029. -->

## Kriteria Selesai
- [x] `Topbar` menampilkan judul setiap route aktif berukuran besar & sisi kanan lebih lapang; `PageHeader` tidak menduplikasi judul.
- [x] Istilah "Log Absensi" berubah menjadi "Absensi" & kolom Pengguna disembunyikan untuk non-Admin.
- [x] `SystemRulesPage` punya Jam Masuk/Pulang; `EmployeesPage` & `EmployeeDetailPage` punya opsi Jam Fleksibel.
- [x] `ProfilePage` punya upload + crop + compress avatar (image only) dan tampil di `Topbar`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `Topbar.tsx` & `PageHeader.tsx`
- [x] Update `id.ts` & `en.ts` ("Log Absensi" → "Absensi") & `AttendanceLogPage.tsx` (hide user col for non-Admin)
- [x] Update `settings.schema.ts`, `SystemRulesPage.tsx`, `employees.schema.ts`, `employees.api.ts`, `EmployeesPage.tsx`, `EmployeeDetailPage.tsx`
- [x] Buat `AvatarCropModal.tsx` & update `ProfilePage.tsx`, `auth.schema.ts`, `users.api.ts`
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`

## Log Progres
- 2026-12-08 11:18 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error; tiket ditutup `done` sesuai `project.md`.
- 2026-12-08 11:15 — Tiket `SE-039` dibuat (`in-progress`).

## Hasil
- Ringkasan: Implementasi seluruh 5 revisi UI/UX + penghapusan duplikasi judul pada `PageHeader`.
- Artefak: `src/components/organisms/{Topbar,AvatarCropModal}.tsx`, `src/components/molecules/PageHeader.tsx`, `src/config/i18n/{id,en}.ts`, `src/pages/{AttendanceLog,SystemRules,Employees,EmployeeDetail,Profile}Page.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
