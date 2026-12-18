# SE-043: Pindahkan Menu Pengaturan Approval ke Grup Pengaturan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Severity | - |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 12:22 |

## Tugas
Memindahkan item menu **Pengaturan Approval** (`/attendance/approval-settings`) di `Sidebar.tsx` dari grup **Absensi & Cuti** ke grup **Pengaturan** (`settings`), serta memperbarui `showSettingsGroup`, `showAttendanceGroup`, dan `getActiveGroupKey`.

## Referensi
- Kode: `src/components/organisms/Sidebar.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Cakupan pemindahan menu | Tidak ada celah — cukup memindahkan item menu di `Sidebar.tsx` ke grup `Pengaturan` dan mempertahankan route `/attendance/approval-settings` agar link eksisting tetap valid | user |

<!-- Level: mini — pemindahan 1 item menu antar grup sidebar tanpa perubahan API/skema. -->

## Kriteria Selesai
- [x] Menu Pengaturan Approval tampil di bawah grup **Pengaturan** (bukan **Absensi & Cuti**).
- [x] Grup **Pengaturan** otomatis terbuka saat berada di `/attendance/approval-settings`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Perbarui `getActiveGroupKey`, `showSettingsGroup`, `showAttendanceGroup`, dan posisi `NavItem` di `Sidebar.tsx`
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`

## Log Progres
- 2026-12-08 12:22 — Menu Pengaturan Approval dipindahkan ke grup Pengaturan di `Sidebar.tsx`, `typecheck` & `build` lulus 0 error. Tiket ditutup oleh SE.
- 2026-12-08 12:22 — Tiket SE-043 dibuat (`in-progress`).

## Hasil
- Ringkasan: Menu Pengaturan Approval (`/attendance/approval-settings`) dipindahkan dari grup Absensi & Cuti ke grup Pengaturan di `Sidebar.tsx`, termasuk auto-expand grup Pengaturan saat route aktif.
- Artefak: `src/components/organisms/Sidebar.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer sesuai `.agent/memory/project.md` (QC & unit test dilewati atas instruksi user).
