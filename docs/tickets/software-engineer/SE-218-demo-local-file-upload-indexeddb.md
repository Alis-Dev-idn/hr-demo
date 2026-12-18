# SE-218: Dukungan Upload File Lokal (IndexedDB) pada Mode Demo

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:07 |

## Tugas
Mengaktifkan seluruh fitur upload & pratinjau file di `hr-demo` dengan penyimpanan lokal di browser pengguna menggunakan `IndexedDB` (persist antar-refresh tanpa membebani batas `5 MB` `localStorage`):
1. Buat `src/main/demo/demoFileStore.ts` berbasis `IndexedDB` (`hr_demo_files_v1`) + in-memory cache yang di-hydrate saat `initDemoMode()`.
2. Tambahkan/lengkapi handler demo untuk:
   - `POST /employees/upload` (dokumen, kontrak, lampiran reimbursement)
   - `GET /employees/contracts` & `GET /employees/documents` & `GET /payroll/reimbursements` (resolve `fileUrl` / `receiptUrl` dari `demoFileStore` bila ada `fileId` / `receiptFileId`)
   - `POST /users/me/avatar` & `GET /auth/me` (resolve `avatarUrl` dari `avatarFileId` / `demoFileStore`)
   - `POST /users/me/theme/logo` & `GET/PUT/DELETE /users/me/theme`
   - `POST/PATCH/DELETE /settings/company/logos`
   - `POST /settings/branding/logo` & `GET/PUT /settings/branding`
   - `GET /files/:fileId` (mengembalikan Blob file untuk unduh/HEAD/preview)
3. Update `users.api.ts` (`uploadMyAvatarApi`) agar menerima `avatarUrl` opsional dari response demo sebelum fallback `/api/files/${fileId}`.

## Referensi
- File terdampak: `src/main/demo/demoFileStore.ts`, `src/main/demo/index.ts`, `src/main/demo/handlers/{authAndUsers,employeesAndAttendance,payrollAndReports,settings}.demo.ts`, `src/main/features/users/users.api.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Mekanisme penyimpanan file upload di demo | User menyetujui penyimpanan lokal browser (`IndexedDB`) untuk mode demo. | user |

<!-- Level: standar — penambahan modul penyimpanan IndexedDB + handler upload lintas fitur demo. -->

## Kriteria Selesai
- [x] Upload dokumen, kontrak, bukti reimbursement, avatar user, logo tema, logo branding, dan logo perusahaan berhasil di `hr-demo` tanpa error 404.
- [x] File tersimpan di `IndexedDB` dan tetap bisa di-preview (`FilePreviewModal`) / ditampilkan (`<img>`) setelah refresh halaman.
- [x] `localStorage` (`hr_demo_db_v1`) hanya menyimpan `fileId` (tidak menyimpan payload biner/Base64).
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Buat `src/main/demo/demoFileStore.ts` (`IndexedDB` + `Map` cache + `ensureDemoFilesHydrated` + `saveDemoFile` + `getDemoFileUrl` + `getDemoFileRecord` + `deleteDemoFile`)
- [x] Update `src/main/demo/demoAdapter.ts` untuk `await ensureDemoFilesHydrated()`
- [x] Tambah/update route upload & resolve URL di `employeesAndAttendance.demo.ts`, `payrollAndReports.demo.ts`, `authAndUsers.demo.ts`, `settings.demo.ts`
- [x] Update `uploadMyAvatarApi` di `src/main/features/users/users.api.ts`
- [x] Verifikasi `tsc --noEmit` (file terkait) & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:06 — Fix Zod validation error pada `POST /employees/contracts` & `POST /employees/documents`: lengkapi `id`, `employee`, dan `fileUrl` via `serializeContract` & `serializeDocument`. `vite build` lulus (`2.57s`).
- 2026-12-18 16:07 — Implementasi selesai. `tsc --noEmit` 0 error pada semua file yang dibuat/diubah; `vite build` lulus (`built in 2.51s`). `CHANGELOG.md` dan index tiket diperbarui; tiket ditutup `done`.
- 2026-12-18 16:02 — Level: standar — Kelas perubahan: `fe`. Tiket dibuat `in-progress` atas persetujuan user.

## Hasil
- Tujuan: Dukungan upload & pratinjau file lokal berbasis `IndexedDB` pada `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `demoFileStore.ts` (penyimpanan `IndexedDB` + cache memori), `demoAdapter.ts` (hidrasi file cache sebelum route handler), handler upload & resolve URL di `employeesAndAttendance.demo.ts`, `payrollAndReports.demo.ts`, `authAndUsers.demo.ts`, `settings.demo.ts`, serta `users.api.ts`.
- Kontrak/Data: n/a (simulasi lokal `IndexedDB` di mode demo)
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file yang dibuat/diubah), `npx.cmd vite build` lulus (`built in 2.51s`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder: `src/main/demo/demoFileStore.ts` ditambahkan · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
