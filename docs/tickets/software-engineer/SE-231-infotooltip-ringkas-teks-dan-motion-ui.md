# SE-231: [TODO Sinkronisasi] `InfoTooltip`, Penyederhanaan Teks Detail, Mobile Bottom-Sheet Exit Animation, & Motion UI

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-229`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 12:00 |

## Tugas
Menyamakan komponen `InfoTooltip`, penyederhanaan teks detail, mobile bottom-sheet exit animation, dan 5 pola animasi `motion` dari `hr-frontend` (`SE-229`) ke `hr-demo`:
1. Install package `motion` dan pasang `<MotionConfig reducedMotion="user">` di `App.tsx`.
2. Tambahkan `src/main/lib/motion.ts`, `RollingNumber.tsx`, dan `InfoTooltip.tsx` (ikon `AlertCircle` hover desktop & tap mobile via portal).
3. Update `Button.tsx` (morph transaksi + spring tap), `ActionMenu.tsx`, `ResponsiveFilterBar.tsx`, `Modal.tsx` (mobile bottom-sheet dengan spring & exit animation via `AnimatePresence`).
4. Update `QuotaMeter.tsx`, `FormField.tsx`, `id.ts`, `ProfilePage.tsx`, `EmployeeDetailPage.tsx`, `PermissionMasterTab.tsx`, `RoleMatrixPanel.tsx` untuk meringkas teks detail & `PageHeader` subtitle ke `InfoTooltip`.
5. Terapkan stagger 35–40ms, layout animation, dan `RollingNumber` pada `DashboardPage`, `MonitoringDashboardView`, `EmployeesPage`, dan `UsersPage`.

## Referensi
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-229-infotooltip-ringkas-teks-dan-motion-ui.md`

## Checklist Pengerjaan
- [x] Install `motion` & pasang `<MotionConfig reducedMotion="user">` di `App.tsx`.
- [x] Buat `motion.ts`, `RollingNumber.tsx`, `InfoTooltip.tsx`.
- [x] Update `Button.tsx`, `ActionMenu.tsx`, `ResponsiveFilterBar.tsx`, `Modal.tsx`.
- [x] Update `QuotaMeter.tsx`, `FormField.tsx`, `id.ts`, dan ringkas teks detail di halaman terkait.
- [x] Terapkan stagger, layout animation, & `RollingNumber` di Dashboard & list utama.
- [x] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 11:20 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-229`).
- 2026-12-28 12:00 — Seluruh implementasi `motion`, `InfoTooltip`, `RollingNumber`, dan penyederhanaan teks detail selesai di `hr-demo`.

## Hasil
- Ringkasan: Package `motion` terpasang, `<MotionConfig reducedMotion="user">` aktif di `App.tsx`, `InfoTooltip`, `RollingNumber`, morph/spring `Button`, mobile bottom-sheet exit animation, stagger & layout animations, serta penyederhanaan teks detail (`id.ts`, `QuotaMeter`, `FormField`, dan halaman terkait) sudah disinkronkan.
- Artefak: `package.json`, `src/main/App.tsx`, `src/main/lib/motion.ts`, `RollingNumber.tsx`, `InfoTooltip.tsx`, `Button.tsx`, `Modal.tsx`, `ResponsiveFilterBar.tsx`, `QuotaMeter.tsx`, `FormField.tsx`, `src/main/config/i18n/id.ts`.
- Verifikasi: `vite build` lulus (`✓ built in 711ms`, exit code 0); 0 error TypeScript pada file baru/terubah.
- Handoff: Selesai.
