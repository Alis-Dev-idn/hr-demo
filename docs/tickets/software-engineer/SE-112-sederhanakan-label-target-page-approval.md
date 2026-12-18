# SE-112: Sederhanakan Label Opsi Target Page Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | SE-111 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:00 |

## Tugas
Hilangkan akhiran `— Admin / SuperAdmin` (serta `— <N> tahap`) dan kode menu dalam tanda kurung `(305)`, `(306)`, `(301/307)` pada opsi `<Select>` Target Halaman di `ApprovalSettingsPage.tsx` agar hanya menampilkan namanya saja.

## Referensi
- Kode terkait: `src/pages/ApprovalSettingsPage.tsx`
- Tiket terkait: [SE-111](SE-111-select-target-page-pengaturan-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — instruksi langsung & jelas | Hapus kode menu `(305)`, `(306)`, `(301/307)` dari `APPROVAL_MODULES` dan gunakan `mod.title` saja pada `targetPageOptions` | user |

<!-- Level: mini — Penyesuaian label teks/opsi pada satu halaman tanpa perubahan logika atau kontrak API. -->

## Kriteria Selesai
- [x] `APPROVAL_MODULES` tidak lagi mencantumkan kode `(305)`, `(306)`, `(301/307)`.
- [x] `targetPageOptions` hanya menampilkan `mod.title` tanpa `— Admin / SuperAdmin` maupun `— <N> tahap`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Hapus kode menu pada `APPROVAL_MODULES` dan sederhanakan `targetPageOptions` di `src/pages/ApprovalSettingsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-112`.

## Log Progres
- 2026-12-12 12:00 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. Tiket ditutup `done`.
- 2026-12-12 11:59 — Tiket dibuat (`in-progress`), Level: mini — penyederhanaan label opsi target page di `ApprovalSettingsPage.tsx`.

## Hasil
- Tujuan: Menghilangkan akhiran `— Admin / SuperAdmin` / `— <N> tahap` dan kode menu `(305)`, `(306)`, `(301/307)` pada opsi target page.
- Kelas perubahan: fe
- Perubahan: `src/pages/ApprovalSettingsPage.tsx` (`APPROVAL_MODULES`, `targetPageOptions`).
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules, 586ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: penyederhanaan label selesai dan verifikasi `typecheck` + `build` lulus.
