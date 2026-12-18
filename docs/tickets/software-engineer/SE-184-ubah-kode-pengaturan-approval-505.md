# SE-184: Ubah Kode `MENU_PENGATURAN_APPROVAL` (`408` → `505`) di Frontend

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | refactor |
| Prioritas | P1 |
| Induk | SE-183 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 09:00 |

## Tugas
Menyelaraskan kode enum `PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL` menjadi `505` di bawah grup `500 - Pengaturan` pada `src/main/data/permissions.data.ts`.

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-136-ubah-kode-pengaturan-approval-505.md`
- Kode terkait: `src/main/data/permissions.data.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Kode baru `MENU_PENGATURAN_APPROVAL` | Diubah dari `408` menjadi `505`. | user |

<!-- Level: mini — perubahan enum & urutan katalog di 1 file -->

## Kriteria Selesai
- [x] `PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL` bernilai `505` di `src/main/data/permissions.data.ts`.
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada `permissions.data.ts`.

## Checklist Pengerjaan
- [x] Update `src/main/data/permissions.data.ts` (`408` → `505`)
- [x] Verifikasi `vite build` & `tsc --noEmit`
- [x] Update `CHANGELOG.md`, tutup `SE-184`, & commit

## Log Progres
- 2026-12-16 09:00 — Kode `MENU_PENGATURAN_APPROVAL` diubah `408 -> 505` di `permissions.data.ts`, `vite build` lulus, tiket ditutup `done`.
- 2026-12-16 08:55 — Level: mini — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menyelaraskan kode `MENU_PENGATURAN_APPROVAL` menjadi `505` di bawah grup `500 - Pengaturan`.
- Kelas perubahan: fe
- Perubahan: `src/main/data/permissions.data.ts`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (693ms); 0 error TypeScript pada `permissions.data.ts`
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
