# SE-205: Perbesar Ukuran Gambar Tanda Tangan pada Preview Slip Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-204 |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 11:28 |

## Tugas
Memperbesar ukuran gambar tanda tangan (`signatureImageUrl`) pada `PayslipPreviewCard.tsx` agar selaras dengan PDF slip gaji dan lebih jelas terbaca.

## Referensi
- Backend/Worker terkait: `hr-backend/docs/tickets/software-engineer/SE-151-perbesar-ttd-pdf-slip-gaji.md`

## Keputusan & Klarifikasi
<!-- Level: mini — penyesuaian ukuran visual gambar TTD di komponen preview (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — ukuran container & `<img>` di `PayslipPreviewCard.tsx` terverifikasi langsung. | - | kode |

## Kriteria Selesai
- [x] Gambar TTD di `PayslipPreviewCard.tsx` diperbesar dan tetap proporsional.
- [x] `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Perbesar tinggi container & `max-h`/`max-w` gambar TTD di `PayslipPreviewCard.tsx`
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 11:28 — Ukuran TTD diperbesar (`h-20`, `max-h-20 max-w-[200px]`), `vite build` lulus (657ms), tiket ditutup (`done`).
- 2026-12-17 11:25 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Memperbesar ukuran gambar TTD pada preview slip gaji.
- Kelas perubahan: fe
- Perubahan: `hr-frontend/src/main/components/organisms/PayslipPreviewCard.tsx`.
- Verifikasi: `npx.cmd vite build` → sukses dalam 657ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
