# SE-037: Perbaikan UI Admin Absensi, Role Induk-Submenu, Floating Sidebar Toggle, Kanban Onboarding, & Upload/TTD Kontrak

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 10:48 |

## Tugas
Mengimplementasikan 5 poin perbaikan & tambahan di `hr-frontend`:
1. Menghilangkan banner peringatan akun belum terdaftar pegawai untuk akun Admin/SuperAdmin di halaman absensi, cuti, dan lembur.
2. Pada Role & Hak Akses (`RoleMatrixPanel` & `UserPermissionModal`): menu induk (`type === 'menu'`) tidak memiliki checkbox CRUD (hanya flag header) dan menghapus menu induk otomatis menghapus seluruh submenu di bawahnya.
3. Pada `Sidebar.tsx`: tombol kecil perkecil/perlebar sidebar desktop diletakkan melingkar menempel di tepi luar kanan sidebar (setengah di dalam/setengah di luar).
4. Pada `OnboardingPage.tsx`: bedakan warna header kartu Onboarding vs Offboarding dan ubah tampilan menjadi papan Kanban 3 kolom (`To Do`, `In Progress`, `Done`) dengan drag-and-drop kiri/kanan.
5. Pada `ContractsPage.tsx` dan `EmployeeDocumentsPage.tsx`: tambah upload file maks 10MB (PDF/Image) dengan validasi awal di client, serta fitur tanda tangan digital (Canvas Signature Pad) di sisi pegawai dengan indikator status sudah/belum ditandatangani.

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Seluruh 5 poin perbaikan | Spesifikasi lengkap langsung dari user | user |

<!-- Level: standar — implementasi UI/UX & integrasi API sesuai SE-028. -->

## Kriteria Selesai
- [x] Banner peringatan absensi tidak tampil untuk akun Admin/SuperAdmin.
- [x] Menu induk di `RoleMatrixPanel` & `UserPermissionModal` tanpa CRUD checkboxes dan hapus induk menghapus semua submenunya.
- [x] Tombol collapse/expand `Sidebar` desktop melingkar di tepi luar kanan.
- [x] `OnboardingPage` memiliki warna header pembeda & Kanban drag-and-drop 3 kolom (`todo`, `in_progress`, `done`).
- [x] `ContractsPage` & `EmployeeDocumentsPage` mendukung upload PDF/Image maks 10MB; `ContractsPage` mendukung tanda tangan digital pegawai & badge status TTD.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `Sidebar.tsx` (floating edge toggle button)
- [x] Update `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx` (parent no CRUD + cascade delete submenus)
- [x] Update `AttendanceLogPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx` (exempt Admin warning)
- [x] Update `employees.schema.ts`, `employees.api.ts`, `OnboardingPage.tsx` (colored header + Kanban drag-drop)
- [x] Update `ContractsPage.tsx` & `EmployeeDocumentsPage.tsx` (upload 10MB PDF/Image + digital signature canvas)
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`

## Log Progres
- 2026-12-08 10:52 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error; tiket ditutup `done` sesuai `project.md`.
- 2026-12-08 10:48 — Tiket `SE-037` dibuat (`in-progress`).

## Hasil
- Ringkasan: Implementasi 5 poin perbaikan & tambahan di `hr-frontend`.
- Artefak: `src/components/organisms/Sidebar.tsx`, `src/components/molecules/FileUploadField.tsx`, `src/components/organisms/SignaturePadModal.tsx`, `src/features/roles/RoleMatrixPanel.tsx`, `src/features/users/UserPermissionModal.tsx`, `src/pages/{Onboarding,Contracts,EmployeeDocuments,AttendanceLog,LeaveRequest,Overtime}Page.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
