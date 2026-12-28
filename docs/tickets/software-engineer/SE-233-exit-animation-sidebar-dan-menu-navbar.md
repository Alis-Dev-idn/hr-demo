# SE-233: [TODO Sinkronisasi] Exit Animation pada `Sidebar` dan Menu Navbar (`Topbar`, `NotificationBell`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | open |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-231`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 11:32 |

## Tugas
Menambahkan `AnimatePresence` + `motion` exit animation pada `Sidebar.tsx` (mobile drawer), `Topbar.tsx` (profile dropdown), dan `NotificationBell.tsx` (popover desktop & mobile bottom-sheet) sesuai `hr-frontend` `SE-231`.

## Referensi
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-231-exit-animation-sidebar-dan-menu-navbar.md`, `../hr-frontend/docs/tickets/software-engineer/SE-232-fix-portal-mobile-notification-bell.md`, `../hr-frontend/docs/tickets/software-engineer/SE-235-fix-exit-animation-mobile-sidebar.md`, `../hr-frontend/docs/tickets/software-engineer/SE-236-persistent-dashboard-shell-sidebar-exit.md`

## Checklist Pengerjaan
- [ ] Update `Sidebar.tsx` mobile drawer dengan `AnimatePresence` & `SPRING_SHEET` (jadikan `motion.div` backdrop dan `motion.aside` drawer sebagai direct children `<AnimatePresence>` dengan `key` unik, dan pakai `x: 'calc(-100% - 1.5rem)'` agar margin `left-2.5` keluar penuh).
- [ ] Pertahankan `DashboardShell` di `ProtectedRoute` (`RouteGuards.tsx` + `DashboardShellContext` passthrough di `DashboardLayout.tsx`) agar `Sidebar` tidak ikut ter-unmount saat navigasi menu.
- [ ] Update `Topbar.tsx` profile dropdown dengan `AnimatePresence` & `SPRING_POPOVER`.
- [ ] Update `NotificationBell.tsx` popover (`top-full mt-3`) & mobile bottom-sheet via `createPortal(..., document.body)` + `sheetRef` + `AnimatePresence`.
- [ ] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 11:32 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-231`).

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
