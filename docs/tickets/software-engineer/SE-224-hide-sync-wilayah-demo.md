# SE-224: Sembunyikan Tombol & Modal Sinkronkan Wilayah pada Mode Demo

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:50 |

## Tugas
Menyembunyikan tombol **"Sinkronkan Wilayah"** beserta `RegionSyncModal` pada `RegionMasterTab.tsx` di `hr-demo` sesuai permintaan user.

## Referensi
- File terdampak: `src/main/features/settings/RegionMasterTab.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Sembunyikan sync wilayah di mode demo | User meminta fitur sync wilayah disembunyikan pada mode demo. | user |

<!-- Level: mini — menyembunyikan tombol & modal sinkronisasi wilayah di hr-demo. -->

## Kriteria Selesai
- [x] Tombol `"Sinkronkan Wilayah"` dan `RegionSyncModal` tidak lagi tampil di `RegionMasterTab.tsx` (`hr-demo`).
- [x] `npx.cmd tsc --noEmit` (0 error pada `RegionMasterTab.tsx`) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Hapus tombol `"Sinkronkan Wilayah"`, `RegionSyncModal`, dan import/state tak terpakai di `RegionMasterTab.tsx`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:50 — Selesai. `tsc --noEmit` 0 error pada `RegionMasterTab.tsx`; `vite build` lulus (`built in 505ms`). Tiket ditutup `done`.
- 2026-12-18 16:49 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menyembunyikan fitur Sinkronkan Wilayah di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `src/main/features/settings/RegionMasterTab.tsx` (hapus tombol `"Sinkronkan Wilayah"`, `RegionSyncModal`, dan import/state tak terpakai).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `RegionMasterTab.tsx`), `npx.cmd vite build` lulus (`built in 505ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
