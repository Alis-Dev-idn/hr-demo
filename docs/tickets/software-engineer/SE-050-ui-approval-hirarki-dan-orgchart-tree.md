# SE-050: UI Pengaturan Approval Hierarki Departemen & OrgChart Flowchart Tree

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-023 |
| Dari | Architect (ARC-017) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 09:20 |

## Tugas
Mengimplementasikan:
1. Pembaruan `ApprovalSettingsPage.tsx` (dan schema/API `attendance.schema.ts`, `attendance.api.ts`) agar mendukung pengaturan hierarki jabatan per kelompok departemen, pemilihan approver + batas stop-at per modul, preview alur mini, dan layout compact.
2. Pembaruan `OrgChartPage.tsx` (tab Hierarki Tim menjadi Flowchart Tree top-down dengan bundle grup otomatis jika bawahan langsung > 3 orang, klik untuk expand semua; tab Per Departemen menjadi kartu compact grid 2–3 kolom dengan collapse/expand & search).
3. Menampilkan info progres approval berjenjang (`approvalChain` / step aktif) pada daftar pengajuan/approval bila tersedia.

## Referensi
- Desain: [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md)
- ADR: [ADR-013](../../adr/ADR-013-multi-level-approval-departemen.md)
- Tiket Induk: [DES-023](../desain/DES-023-approval-hirarki-departemen-dan-orgchart-tree.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Spesifikasi UI & kontrak API | Mengikuti `UI-023` & `ADR-013` | user (DES-023) |

<!-- Level: standar — implementasi frontend & verifikasi typecheck + build hijau (QC dilewati sesuai project.md). -->

## Kriteria Selesai
- [x] `ApprovalSettingsPage.tsx` mendukung selector departemen (Default + per departemen), reorder hierarki jabatan tertinggi → terendah, pemilihan approver & batas stop-at per modul, serta tampilan compact.
- [x] `OrgChartPage.tsx` tab Hierarki Tim tampil sebagai Flowchart Tree top-down dengan bundle grup otomatis (> 3 bawahan langsung) yang bisa diklik untuk expand semua anggota.
- [x] `OrgChartPage.tsx` tab Per Departemen tampil compact (grid anggota padat, collapse/expand, pencarian cepat).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Update `src/features/attendance/attendance.schema.ts` & `attendance.api.ts` untuk kontrak `ApprovalRules` per departemen & `approvalChain`.
- [x] Implementasi `src/pages/ApprovalSettingsPage.tsx` sesuai `UI-023`.
- [x] Implementasi komponen tree/bundle & pembaruan `src/pages/OrgChartPage.tsx` sesuai `UI-023`.
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`.

## Log Progres
- 2026-12-09 09:28 — Implementasi UI Pengaturan Approval compact & OrgChart Flowchart Tree selesai. `typecheck` & `build` hijau (0 error). Tiket ditutup `done` sesuai `project.md`.
- 2026-12-09 09:20 — Tiket SE-050 dibuat dari handoff ARC-017.

## Hasil
- Ringkasan: Pembaruan `ApprovalSettingsPage` (hierarki jabatan per departemen, batas stop-at per modul, preview alur mini, layout compact), `OrgHierarchyTree` (flowchart tree top-down + bundle grup > 3), & `OrgChartPage` (tab Per Departemen compact).
- Artefak: `src/features/attendance/{attendance.schema.ts,attendance.api.ts}`, `src/pages/ApprovalSettingsPage.tsx`, `src/components/organisms/OrgHierarchyTree.tsx`, `src/pages/OrgChartPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (built in 663ms).
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati, build hijau).
