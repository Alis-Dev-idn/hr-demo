# SE-144: Grab-to-Scroll Mouse pada Flowchart Horizontal Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-143 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 13:00 |

## Tugas
Menambahkan fitur **grab-to-scroll** dengan mouse (`cursor-grab` / `cursor-grabbing`) pada kontainer flowchart horizontal `ApprovalSettingsPage.tsx` agar pengguna desktop dapat menggeser alur ke kiri/kanan dengan mouse meski scrollbar disembunyikan, tanpa mengganggu klik tombol, `<Select>`, maupun drag-and-drop handle `GripVertical`.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-143](SE-143-ui-multi-approver-tahap-pegawai-any-all.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — interaksi grab-to-scroll mouse pada kontainer flowchart sudah jelas. | Langsung dikerjakan dengan level `mini` | user |

<!-- Level: mini — tambah interaksi grab-to-scroll mouse pada kontainer flowchart -->

## Kriteria Selesai
- [x] Kontainer flowchart mendukung grab-to-scroll dengan mouse (`cursor-grab` saat idle, `cursor-grabbing` saat digeser).
- [x] Menggeser dengan mouse (> 4px) tidak memicu klik tidak sengaja pada kartu tahap, dan tidak bentrok dengan tombol hapus, `<Select>`, maupun handle `GripVertical`.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah `flowScrollRef` dan `handleFlowPointerDown` pada `ApprovalSettingsPage.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 13:00 — Grab-to-scroll mouse selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 12:55 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: mini`).

## Hasil
- Tujuan: Memudahkan geser kiri/kanan flowchart di desktop dengan mouse grab-to-scroll.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` (`flowScrollRef`, `handleFlowPointerDown`, `isPanningFlow`, `suppressNextClickRef`).
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (621ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-144`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
