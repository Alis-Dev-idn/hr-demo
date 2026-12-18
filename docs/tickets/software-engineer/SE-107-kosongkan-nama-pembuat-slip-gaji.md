# SE-107: Kosongkan Nama Pembuat di Preview Slip Gaji Jika Tidak Ada Supervisor

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:20 |

## Tugas
Mengubah fallback tanda tangan di `PayslipPreviewCard.tsx` agar jika `slip.supervisorName` kosong/`null`, area di bawah garis tanda tangan dikosongkan (tidak menampilkan teks default atau username).

## Kriteria Selesai
- [x] Area di bawah garis tanda tangan kosong jika `supervisorName` null/kosong.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/components/organisms/PayslipPreviewCard.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:25 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 07:20 — Level: mini — kosongkan nama pembuat saat null di `PayslipPreviewCard.tsx`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: `PayslipPreviewCard.tsx` kini mengosongkan area di bawah garis tanda tangan bila `supervisorName` tidak tersedia.
- Artefak: `src/components/organisms/PayslipPreviewCard.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
