# SE-071: Implementasi UI Menu Kenaikan Jabatan, Pengingat Dashboard/Profil, & Pusat Notifikasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | ARC-021 |
| Dari | Architect (ARC-021) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:40 |

## Tugas
Mengimplementasikan UI & integrasi API untuk menu Kepegawaian -> Kenaikan Jabatan (`107`), pengingat warna (Hijau/Kuning/Merah) di Dashboard, Profil Saya, Detail Pegawai, serta Menu/Lonceng Notifikasi di `hr-frontend` sesuai `UI-028` dan `ADR-016`.

## Referensi
- Desain: [UI-028](../../design/UI-028-kenaikan-jabatan-dan-notifikasi.md)
- Arsitektur: [ADR-016](../../adr/ADR-016-kenaikan-jabatan-dan-notifikasi.md)

## Kriteria Selesai
- [x] `MENU_KENAIKAN_JABATAN = 107` ditambahkan di `src/data/permissions.data.ts`, Sidebar, dan Router (`/employees/promotions`).
- [x] Komponen reusable `PromotionSignalBadge`, `PromotionReminderCard`, dan `NotificationBell` dibuat sesuai Atomic Design.
- [x] Halaman `PromotionsPage` (`/employees/promotions`) & `NotificationsPage` (`/notifications`) selesai dengan seluruh filter, modal tambah/edit (manual default & otomatis rentang bulan), modal pengaturan jabatan ditunjuk & ambang kuning, serta konfirmasi `Terapkan Kenaikan` / `Tandai Selesai`.
- [x] Pengingat terintegrasi di `DashboardPage`, `ProfilePage`, dan `EmployeeDetailPage`.
- [x] i18n (`id.ts` & `en.ts`) lengkap; `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah permission `107`, i18n (`id.ts` & `en.ts`), dan schema/API client (`promotions` & `notifications`).
- [x] Buat komponen `PromotionSignalBadge`, `PromotionReminderCard`, dan `NotificationBell` + integrasi ke `Topbar`.
- [x] Buat `PromotionsPage` dan `NotificationsPage`, daftarkan di `Sidebar` dan `App.tsx`.
- [x] Integrasikan kartu pengingat di `DashboardPage`, `ProfilePage`, dan `EmployeeDetailPage`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-10 13:44 — Implementasi `hr-frontend` selesai, `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. `SE-071` ditutup `done` sesuai `project.md` (QC dilewati).

## Hasil
- Ringkasan: UI Menu Kenaikan Jabatan (`107`), pengingat kode warna di Dashboard/Profil/Detail Pegawai, dan Pusat Notifikasi (`NotificationBell` + `/notifications`) selesai diimplementasikan.
- Artefak: `src/pages/PromotionsPage.tsx`, `src/pages/NotificationsPage.tsx`, `src/components/molecules/PromotionSignalBadge.tsx`, `src/components/organisms/PromotionReminderCard.tsx`, `src/components/organisms/NotificationBell.tsx`, `src/features/promotions/promotions.api.ts`, `src/features/notifications/notifications.api.ts`, `src/data/permissions.data.ts`, `src/components/organisms/Topbar.tsx`, `src/components/organisms/Sidebar.tsx`, `src/App.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/ProfilePage.tsx`, `src/pages/EmployeeDetailPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
