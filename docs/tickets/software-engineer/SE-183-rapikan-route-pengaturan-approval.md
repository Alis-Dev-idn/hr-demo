# SE-183: Rapikan Route & Grup Induk `MENU_PENGATURAN_APPROVAL` ke Pengaturan (`/settings/approval-settings`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | refactor |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 08:50 |

## Tugas
Merapikan tata letak dan route `MENU_PENGATURAN_APPROVAL` (`408`) agar berada di bawah grup induk `MENU_SETTING` (`500`) di `permissions.data.ts`, memindahkan route utamanya ke `/settings/approval-settings` (dengan redirect kompatibilitas dari `/attendance/approval-settings` di `App.tsx`), serta memperbarui `Sidebar.tsx` dan `Topbar.tsx`.

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-135-pindah-parent-pengaturan-approval.md`
- Kode terkait: `src/main/data/permissions.data.ts`, `src/main/App.tsx`, `src/main/components/organisms/Sidebar.tsx`, `src/main/components/organisms/Topbar.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tata letak & route Pengaturan Approval | Dipindahkan ke grup `500` & route `/settings/approval-settings` (+ redirect dari `/attendance/approval-settings`). | user |

<!-- Level: mini — pemindahan route & parentCode -->

## Kriteria Selesai
- [x] `permissions.data.ts` menempatkan `MENU_PENGATURAN_APPROVAL` dengan `parentCode: PermissionMenuCode.MENU_SETTING`.
- [x] `App.tsx`, `Sidebar.tsx`, dan `Topbar.tsx` menggunakan `/settings/approval-settings` (dengan redirect `/attendance/approval-settings` → `/settings/approval-settings`).
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada seluruh file yang disentuh.

## Checklist Pengerjaan
- [x] Update `src/main/data/permissions.data.ts`
- [x] Update `src/main/App.tsx`, `src/main/components/organisms/Sidebar.tsx`, & `src/main/components/organisms/Topbar.tsx`
- [x] Verifikasi `vite build` & `tsc --noEmit`
- [x] Update `CHANGELOG.md`, `route-map.md`, tutup `SE-183`, & commit

## Log Progres
- 2026-12-16 08:50 — Route & `parentCode` `MENU_PENGATURAN_APPROVAL` dirapikan ke `/settings/approval-settings` & grup `500`, `vite build` lulus, tiket ditutup `done`.
- 2026-12-16 08:45 — Level: mini — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Merapikan route & grup induk `MENU_PENGATURAN_APPROVAL` ke Pengaturan (`/settings/approval-settings`).
- Kelas perubahan: fe
- Perubahan: `permissions.data.ts`, `App.tsx`, `Sidebar.tsx`, `Topbar.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (587ms); 0 error TypeScript pada file yang disentuh
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
