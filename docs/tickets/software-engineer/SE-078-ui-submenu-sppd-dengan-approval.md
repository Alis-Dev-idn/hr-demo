# SE-078: UI Submenu SPPD (`409`) & Pengaturan Approval SPPD

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-059 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:28 |

## Tugas
Menambahkan submenu **SPPD** (`409`) pada grup **Absensi & Cuti** di `hr-frontend`:
- `MENU_SPPD = 409` di `permissions.data.ts`, `Sidebar.tsx`, `Topbar.tsx`, `App.tsx`, dan i18n (`id.ts`, `en.ts`, `types.ts`).
- `SppdPage.tsx` (`/attendance/sppd`) dengan tab Pengajuan Aktif & Riwayat, modal pengajuan SPPD (tujuan, tanggal berangkat/kembali, keperluan, transportasi, estimasi biaya), serta aksi `Setujui` / `Tolak` (via `RejectReasonModal`) sesuai hierarki approval.
- Integrasi modul `sppd` pada `ApprovalSettingsPage.tsx` (`408`).

## Kriteria Selesai
- [x] `SppdPage.tsx` selesai dengan pengajuan, filter, tab Pengajuan & Riwayat, dan approval multi-level.
- [x] `ApprovalSettingsPage.tsx` mendukung pengaturan approval SPPD.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `permissions.data.ts`, i18n (`types.ts`, `id.ts`, `en.ts`), `Sidebar.tsx`, `Topbar.tsx`, `App.tsx`.
- [x] Tambah API & schema SPPD di `src/features/attendance/`.
- [x] Buat `SppdPage.tsx` dan update `ApprovalSettingsPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:33 — UI submenu SPPD (`409`) dan integrasi Pengaturan Approval SPPD selesai. `typecheck` & `build` lulus 0 error. `SE-078` ditutup `done`.

## Hasil
- Ringkasan: Submenu SPPD (`409`) di grup Absensi & Cuti serta pengaturan approval SPPD selesai diimplementasikan di `hr-frontend`.
- Artefak: `src/pages/SppdPage.tsx`, `src/pages/ApprovalSettingsPage.tsx`, `src/features/attendance/attendance.schema.ts`, `src/features/attendance/attendance.api.ts`, `src/data/permissions.data.ts`, `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`, `src/App.tsx`, `src/config/i18n/*`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
