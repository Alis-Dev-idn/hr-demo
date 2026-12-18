# SE-011: Implementasi Reusable PageHeader, Segmented Tabs, & Layout Mobile Compact

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-008 |
| Dari | Designer (DES-008) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:10 |

## Tugas
Implementasikan komponen reusable `PageHeader` dan perluasan `Tabs` (`variant="segmented"`) sesuai [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md), lalu terapkan pada `RolesPage`, `UsersPage`, dan `ProfilePage` agar pola header & tab mobile-first lebih compact, rapi, dan seragam.

## Referensi
- Desain: [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md)
- Tiket asal: [DES-008](../desain/DES-008-reusable-page-header-compact-tabs.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Pola header & tabs mobile + verifikasi | Sesuai UI-008; verifikasi cukup `typecheck` & `build` tanpa unit test/QC | User & `project.md` |

<!-- Level: standar — implementasi molecule reusable + penyesuaian 3 halaman + i18n -->

## Kriteria Selesai
- [x] `PageHeader` dibuat di `src/components/molecules/PageHeader.tsx` dan diekspor di `src/components/molecules/index.ts`.
- [x] `Tabs` di `src/components/molecules/Tabs.tsx` mendukung `variant?: 'pill' | 'segmented'`.
- [x] `RolesPage.tsx`, `UsersPage.tsx`, dan `ProfilePage.tsx` menggunakan `PageHeader`; `RolesPage.tsx` memakai `Tabs` varian `segmented` dan microcopy ringkas (`id.ts`, `en.ts`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Buat `PageHeader.tsx` dan ekspor di `src/components/molecules/index.ts`.
- [x] Perbarui `Tabs.tsx` untuk mendukung `variant="segmented"`.
- [x] Perbarui microcopy `roles` di `src/config/i18n/id.ts` dan `src/config/i18n/en.ts`.
- [x] Terapkan `PageHeader` & `Tabs` di `RolesPage.tsx`, serta `PageHeader` di `UsersPage.tsx` dan `ProfilePage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Perbarui `.agent/context/src-components.md` dan `docs/CHANGELOG.md`.

## Log Progres
- 2026-12-03 16:10 — `typecheck` & `build` lulus. Dokumen konteks & CHANGELOG diperbarui. Tiket ditutup `done` (QC dilewati sesuai `project.md`).
- 2026-12-03 16:09 — `PageHeader`, `Tabs` (`segmented`), i18n (`types.ts`, `id.ts`, `en.ts`), dan integrasi pada `RolesPage`, `UsersPage`, `ProfilePage` selesai.
- 2026-12-03 16:08 — Tiket dibuat dari handoff `DES-008` dan langsung diambil `in-progress` dalam rantai multi-peran (`14-multi-peran.md`).

## Hasil
- Tujuan: Menyeragamkan pola header halaman (`PageHeader`) dan `Tabs` segmented compact untuk tampilan mobile-first sesuai `UI-008`.
- Perubahan: `src/components/molecules/PageHeader.tsx`, `src/components/molecules/Tabs.tsx`, `src/components/molecules/index.ts`, `src/config/i18n/{types,id,en}.ts`, `src/pages/{RolesPage,UsersPage,ProfilePage}.tsx`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Build/Lint: `npm.cmd run typecheck` → sukses; `npm.cmd run build` → sukses (`vite build` 379ms).
- Dokumen diperbarui: `.agent/context/src-components.md`, `docs/CHANGELOG.md`, `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: tidak ada lanjutan karena tahap QC dilewati sesuai `.agent/memory/project.md`.
