# SE-051: Revisi Tipografi (+3px), Input Select Departemen, Navbar Title, & Mobile Drag-Drop + Click-Order Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-024 |
| Dari | Designer (DES-024) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 09:46 |

## Tugas
Mengimplementasikan 4 poin revisi dari user sesuai [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md):
1. Naikkan ukuran teks global (`+3px`) di `src/index.css` serta ganti teks mini (`10px`/`11px`) menjadi minimal `13px`/`14px`.
2. Ganti pemilih kelompok departemen di `ApprovalSettingsPage.tsx` menjadi `<Select>` dan catat konvensi "gunakan `<Select>` untuk input pilihan" di `.agent/memory/project.md`.
3. Perbaiki bug judul navbar di `Topbar.tsx` untuk `/attendance/approval-settings` (dan route absensi/audit terkait yang belum terdaftar).
4. Perbaiki `ApprovalSettingsPage.tsx`:
   - Drag-and-drop hierarki jabatan berbasis Pointer Events (`onPointerDown` + `touch-none`) agar berfungsi di mobile, dilengkapi indikator garis/label `"Letakkan di sini"` saat drag.
   - Hilangkan `<Select>` "Batas Stop" di kartu modul; gunakan urutan klik (`1`, `2`, `3`, ...) langsung pada pill jabatan dengan item terakhir sebagai batas stop otomatis.

## Referensi
- Desain: [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md)
- Tiket Induk: [DES-024](../desain/DES-024-revisi-tipografi-select-navbar-dragdrop.md)

## Kriteria Selesai
- [x] Ukuran teks global naik `+3px` dan tidak ada teks `< 13px` di halaman yang diubah.
- [x] Pemilih departemen di `ApprovalSettingsPage.tsx` memakai `<Select>`, dan konvensi tercatat di `.agent/memory/project.md`.
- [x] Navbar di `/attendance/approval-settings` menampilkan `"Pengaturan Approval"` (bukan `"Dashboard"`).
- [x] Drag-drop hierarki berjalan di mobile/touch dengan indikator posisi drop yang jelas, dan kartu modul memakai penomoran urutan klik (`1, 2, ...`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Catat konvensi input `<Select>` di `.agent/memory/project.md` dan naikkan skala font `+3px` di `src/index.css`.
- [x] Perbaiki mapping judul navbar di `src/components/organisms/Topbar.tsx`.
- [x] Perbarui `src/pages/ApprovalSettingsPage.tsx` (`<Select>` departemen, pointer drag-drop + drop indicator, click-order numbering `1, 2, ...`, ukuran teks).
- [x] Perbarui ukuran teks di `src/components/organisms/OrgHierarchyTree.tsx` & `src/pages/OrgChartPage.tsx`.
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`.

## Log Progres
- 2026-12-09 09:48 — Seluruh revisi selesai diimplementasikan; `typecheck` & `build` hijau (0 error). Tiket ditutup `done` sesuai `project.md`.
- 2026-12-09 09:46 — Tiket SE-051 dibuat dari handoff DES-024 dan langsung `in-progress`.

## Hasil
- Ringkasan: Revisi skala teks `+3px`, konvensi `<Select>` di `project.md`, perbaikan navbar title `Topbar.tsx`, pointer drag-drop mobile + indikator `"Letakkan di sini"`, dan penomoran urutan klik (`1, 2, ...`) di `ApprovalSettingsPage.tsx`.
- Artefak: `.agent/memory/project.md`, `src/index.css`, `src/components/organisms/Topbar.tsx`, `src/pages/ApprovalSettingsPage.tsx`, `src/components/organisms/OrgHierarchyTree.tsx`, `src/pages/OrgChartPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (built in 498ms).
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati, build hijau).
