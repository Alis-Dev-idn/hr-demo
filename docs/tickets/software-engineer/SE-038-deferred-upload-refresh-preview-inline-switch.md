# SE-038: Perbaikan Deferred Upload + Toastify Progress + 401 Refresh Retry, Master Select Kontrak, In-App File Preview, & Inline Status Switch

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 11:02 |

## Tugas
Mengimplementasikan 5 perbaikan pada `hr-frontend`:
1. **Deferred Upload + Toastify Progress**: `FileUploadField` hanya memvalidasi & menyimpan `File` secara lokal; upload ke server baru dijalankan saat tombol **Simpan** diklik dengan notifikasi proses Toastify (`loading` → `success`/`error`).
2. **401 Refresh Token Retry pada Upload**: Memastikan `http.ts` & `uploadEmployeeFileApi` menangani `401` pada `FormData` dengan refresh token lalu mengulang upload otomatis tanpa boundary rusak.
3. **Master Jabatan & Departemen di Kontrak**: Form tambah kontrak pada `ContractsPage` mengambil pilihan Departemen & Jabatan dari master data (`listDepartmentsApi`, `listPositionsApi`), otomatis terisi dari pegawai terpilih jika tersedia.
4. **In-App Preview PDF/Image**: Mengganti link `target="_blank"` di `ContractsPage` & `EmployeeDocumentsPage` menjadi modal pratinjau `FilePreviewModal` langsung di dalam aplikasi.
5. **Inline Status Switch**: Menambahkan komponen `<Switch>` langsung pada kolom Status di `UsersPage`, `MasterDataPage`, `ShiftSchedulePage`, dan `EmployeesPage` (item baru selalu default aktif).

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Seluruh 5 poin perbaikan | Instruksi langsung user | user |

<!-- Level: standar — perbaikan terarah pada lapisan frontend. -->

## Kriteria Selesai
- [x] Upload file hanya berjalan saat Simpan ditekan dengan toast progress.
- [x] `http.ts` me-retry `FormData` setelah refresh token 401 dengan header bersih.
- [x] Kontrak memakai `<Select>` master departemen & jabatan.
- [x] Preview PDF & gambar tampil di modal in-app (`FilePreviewModal`).
- [x] Inline `<Switch>` aktif/nonaktif tersedia di kolom Status pada `UsersPage`, `MasterDataPage`, `ShiftSchedulePage`, `EmployeesPage`.
- [x] Tombol collapse/expand `Sidebar` desktop tidak terpotong oleh `Topbar` (`lg:z-40`).
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `http.ts`, `toast.tsx`, `employees.api.ts`, `FileUploadField.tsx`, buat `FilePreviewModal.tsx`
- [x] Update `ContractsPage.tsx` & `EmployeeDocumentsPage.tsx`
- [x] Tambah inline `<Switch>` di `UsersPage.tsx`, `MasterDataPage.tsx`, `ShiftSchedulePage.tsx`, `EmployeesPage.tsx`
- [x] Perbaiki z-index tombol `Sidebar.tsx` (`lg:z-40`)
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`

## Log Progres
- 2026-12-08 11:04 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error; tiket ditutup `done` sesuai `project.md`.
- 2026-12-08 11:02 — Tiket `SE-038` dibuat (`in-progress`).

## Hasil
- Ringkasan: Implementasi deferred upload + toastify progress, 401 FormData refresh retry, select master kontrak, in-app FilePreviewModal, inline status Switch, serta perbaikan z-index tombol sidebar.
- Artefak: `src/lib/{http,toast}.ts(x)`, `src/components/molecules/FileUploadField.tsx`, `src/components/organisms/{FilePreviewModal,Sidebar}.tsx`, `src/pages/{Contracts,EmployeeDocuments,Users,MasterData,ShiftSchedule,Employees}Page.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
