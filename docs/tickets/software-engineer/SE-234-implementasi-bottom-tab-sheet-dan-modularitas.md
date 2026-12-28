# SE-234: [TODO Sinkronisasi] Mobile Bottom Tab Sheet, `PageHeader` 1-Baris, `BottomSheet` Reusable, & Refactor Modularitas

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-233` / `UI-040`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 12:00 |

## Tugas
Menyamakan implementasi `UI-040` / `SE-233` dari `hr-frontend` ke `hr-demo`:
1. Buat `BottomSheet.tsx` reusable dan pakai di `ActionMenu`, `ResponsiveFilterBar`, `NotificationBell`, serta `Tabs`.
2. Update `Tabs.tsx` (`mobilePlacement?: 'bottom' | 'inline'`, sticky bottom bar + `BottomSheet` di mobile `< 640px`), `DashboardLayout.tsx` (`pb-24 sm:pb-6`), dan pasang `mobilePlacement="inline"` pada sub-tab / tab dalam modal.
3. Update `PageHeader.tsx` menjadi 1 baris sejajar (`flex-row items-center justify-between gap-3`).
4. Ekstrak `EmployeePerformanceTab.tsx` dan `UserPermanentDeleteModals.tsx` dari halaman detail terkait.

## Referensi
- Desain: `../hr-frontend/docs/design/UI-040-bottom-tab-sheet-dan-pageheader-sejajar.md`
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-233-implementasi-bottom-tab-sheet-dan-modularitas.md`

## Checklist Pengerjaan
- [x] Buat `BottomSheet.tsx` dan refactor `ActionMenu`, `ResponsiveFilterBar`, `NotificationBell`.
- [x] Update `Tabs.tsx`, `DashboardLayout.tsx`, & sub-tab `mobilePlacement="inline"`.
- [x] Update `PageHeader.tsx` menjadi 1 baris sejajar.
- [x] Ekstrak `EmployeePerformanceTab.tsx` & `UserPermanentDeleteModals.tsx`.
- [x] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 11:45 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-233`).
- 2026-12-28 12:00 — `BottomSheet.tsx`, `Tabs.tsx` bottom sheet, `PageHeader.tsx` 1-baris, dan ekstraksi komponen modular selesai di `hr-demo`.

## Hasil
- Ringkasan: `BottomSheet.tsx` dibuat sebagai komponen reusable untuk `ActionMenu`, `ResponsiveFilterBar`, `NotificationBell`, dan `Tabs`; `PageHeader` diselaraskan 1 baris; serta `EmployeePerformanceTab.tsx` dan `UserPermanentDeleteModals.tsx` diekstrak dari halaman detail terkait.
- Artefak: `BottomSheet.tsx`, `Tabs.tsx`, `PageHeader.tsx`, `DashboardLayout.tsx`, `EmployeePerformanceTab.tsx`, `UserPermanentDeleteModals.tsx`.
- Verifikasi: `vite build` lulus (`✓ built in 711ms`, exit code 0); 0 error TypeScript pada file baru/terubah.
- Handoff: Selesai.
