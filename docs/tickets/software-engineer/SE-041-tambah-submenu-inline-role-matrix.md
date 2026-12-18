# SE-041: Tambah Submenu Langsung di Dalam Grup Menu Role Matrix & Sinkronisasi Submenu Baru Admin

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 12:02 |

## Tugas
Memperbaiki UX & alur penambahan submenu pada menu **Role & Hak Akses** (`RoleMatrixPanel`):
1. Saat sebuah grup menu sudah ada pada role (mis. `400 — MENU_ABSENSI`) dan terdapat submenu baru yang belum dimiliki role tersebut, admin/superadmin harus bisa menambahkan submenu tersebut langsung di dalam grup menu yang sudah ada (tanpa harus menghapus grup menu lalu menambah ulang semuanya).
2. Memastikan submenu baru (`407`, `408`) otomatis ditambahkan ke role `Admin` pada `syncDefaultRolePermissions()` jika belum ada, agar Admin dapat melihat dan memberikan hak akses submenu baru tersebut ke role bawahannya.

## Referensi
- Tiket terkait: [SE-040](SE-040-implementasi-approval-jabatan-shift-picker-preview.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Masalah tambah submenu di Role & Hak Akses | Tambah picker submenu inline di dalam grup menu RoleMatrixPanel | user |

<!-- Level: standar — perbaikan bug/UX pada komponen RoleMatrixPanel dan sinkronisasi permission default Admin. -->

## Kriteria Selesai
- [x] Di dalam setiap grup menu pada `RoleMatrixPanel`, tersedia kontrol inline untuk menambahkan submenu yang belum dimiliki grup tersebut.
- [x] `syncDefaultRolePermissions` memastikan `407` & `408` tersedia untuk role `Admin`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` (`hr-frontend`) serta `npm.cmd run build` (`hr-backend`) lulus 0 error.

## Checklist Pengerjaan
- [x] Tambahkan kontrol inline `+ Tambah Submenu` di dalam setiap grup accordion `RoleMatrixPanel.tsx`.
- [x] Pastikan `syncDefaultRolePermissions` di `hr-backend/src/modules/auth/permission.sync.ts` menambahkan `407` & `408` ke role `Admin` jika belum ada.
- [x] Verifikasi build backend & frontend.

## Log Progres
- 2026-12-08 12:03 — Selesai: build backend & frontend lulus 0 error. Ditutup oleh Software Engineer sesuai `project.md`.
- 2026-12-08 12:02 — Tiket `SE-041` dibuat dari laporan langsung user dan mulai dikerjakan.

## Hasil
- Ringkasan: Penambahan kontrol inline `Tambah Submenu` di dalam setiap grup menu pada `RoleMatrixPanel` dan sinkronisasi otomatis submenu `407` & `408` pada role `Admin`.
- Artefak: `hr-frontend/src/features/roles/RoleMatrixPanel.tsx`, `hr-backend/src/modules/auth/permission.sync.ts`.
- Verifikasi: `hr-backend` `npm.cmd run build` (0 error), `hr-frontend` `npm.cmd run typecheck` & `npm.cmd run build` (0 error, 592ms).
- Handoff: Ditutup oleh Software Engineer (sesuai `project.md`: QC & unit test diabaikan).
