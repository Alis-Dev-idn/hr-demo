# SE-052: Penyesuaian Skala Tipografi (-1.5px dari Revisi Sebelumnya)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | SE-051 |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:00 |

## Tugas
Mengurangi ukuran teks sebesar `1.5px` dari skala sebelumnya (`SE-051`) pada `src/index.css` serta `text-[13px]` di `ApprovalSettingsPage.tsx`, `OrgHierarchyTree.tsx`, dan `OrgChartPage.tsx`.

<!-- Level: mini — penyesuaian konstanta CSS tipografi tanpa ubah logika/kontrak. -->

## Kriteria Selesai
- [x] `--text-xs`, `--text-sm`, `--text-base` di `src/index.css` dikurangi `1.5px` (`13.5px`, `15.5px`, `17.5px`).
- [x] `text-[13px]` di komponen terdampak dikurangi menjadi `text-[11.5px]`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `src/index.css`.
- [x] Update `text-[13px]` → `text-[11.5px]` di `ApprovalSettingsPage.tsx`, `OrgHierarchyTree.tsx`, `OrgChartPage.tsx`.
- [x] Verifikasi `typecheck` & `build`.

## Log Progres
- 2026-12-09 10:02 — Penyesuaian skala teks `-1.5px` selesai; `typecheck` & `build` hijau. Tiket ditutup `done`.
- 2026-12-09 10:00 — Level: mini — penyesuaian skala CSS tipografi. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Skala teks dikurangi `1.5px` (`--text-xs: 13.5px`, `--text-sm: 15.5px`, `--text-base: 17.5px`) dan `text-[13px]` → `text-[11.5px]`.
- Artefak: `src/index.css`, `src/pages/ApprovalSettingsPage.tsx`, `src/components/organisms/OrgHierarchyTree.tsx`, `src/pages/OrgChartPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (built in 602ms).
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati, build hijau).
