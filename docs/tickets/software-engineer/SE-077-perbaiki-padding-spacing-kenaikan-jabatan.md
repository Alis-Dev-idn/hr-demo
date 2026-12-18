# SE-077: Perbaiki Padding & Spacing `PromotionReminderCard`, `DashboardPage`, dan `PromotionsPage`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-071 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:25 |

## Tugas
Memperbaiki layout visual Kenaikan Jabatan:
1. Menambahkan padding (`p-5`) pada `PromotionReminderCard` agar header & item tidak menempel ke tepi kartu, dan membuat grid pengingat di `DashboardPage` penuh jika hanya ada 1 panel.
2. Membungkus konten `PromotionsPage` & `NotificationsPage` dengan `<div className="w-full space-y-6">` agar tombol aksi di `PageHeader` tidak menempel/menumpuk ke kartu di bawahnya.

## Kriteria Selesai
- [x] `PromotionReminderCard` memiliki padding yang rapi (`p-5`).
- [x] `PromotionsPage` & `NotificationsPage` memiliki jarak vertikal konsisten (`space-y-6`) antara `PageHeader` dan konten di bawahnya.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `PromotionReminderCard.tsx`, `DashboardPage.tsx`, `PromotionsPage.tsx`, dan `NotificationsPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:25 — `padding="md"` ditambahkan pada `Card` di `PromotionReminderCard.tsx`, `PromotionsPage.tsx`, dan `NotificationsPage.tsx`, serta wrapper `space-y-6` dan grid penuh saat 1 panel di `DashboardPage.tsx`. `typecheck` & `build` lulus 0 error. `SE-077` ditutup `done`.

## Hasil
- Ringkasan: Layout visual `PromotionReminderCard`, `DashboardPage`, `PromotionsPage`, dan `NotificationsPage` kini rapi dengan padding `md` dan jarak vertikal `space-y-6`.
- Artefak: `src/components/organisms/PromotionReminderCard.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/PromotionsPage.tsx`, `src/pages/NotificationsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
