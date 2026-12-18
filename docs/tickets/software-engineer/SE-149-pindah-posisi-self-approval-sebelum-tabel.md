# SE-149: Pindahkan Blok Penyetuju Pengganti Sebelum Tabel Pilih Pegawai di Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-148 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 15:00 |

## Tugas
Memindahkan posisi blok **Penyetuju Pengganti (Saat Penyetuju Mengajukan Sendiri)** pada `ApprovalSettingsPage.tsx` ke posisi sebelum area pilih pegawai (di antara flowchart dan area pencarian/tabel ceklis pegawai) agar lebih mudah diakses.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-148](SE-148-sembunyikan-self-approval-mode-jabatan.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — pemindahan posisi blok UI sudah jelas. | Langsung dikerjakan dengan level `mini` | user |

<!-- Level: mini — memindahkan posisi blok JSX pada ApprovalSettingsPage -->

## Kriteria Selesai
- [x] Blok **Penyetuju Pengganti** tampil sebelum area pencarian & tabel ceklis pegawai (tetap hanya pada mode `Pegawai`).
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Pindahkan blok Penyetuju Pengganti ke atas area pilih pegawai di `ApprovalSettingsPage.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 15:00 — Posisi blok Penyetuju Pengganti dipindahkan ke sebelum area pilih pegawai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 14:55 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: mini`).

## Hasil
- Tujuan: Memudahkan akses blok Penyetuju Pengganti dengan menempatkannya sebelum tabel pilih pegawai.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (736ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-149`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
