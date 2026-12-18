# SE-147: Kecualikan Penyetuju Utama & Tambah Filter Departemen/Jabatan pada Penyetuju Pengganti

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-146 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 14:35 |

## Tugas
Memperbarui blok **Penyetuju Pengganti (Saat Penyetuju Mengajukan Sendiri)** pada `ApprovalSettingsPage.tsx`:
1. Mengecualikan pegawai yang sudah dipilih sebagai penyetuju utama di alur aktif (`draft[mod.stageKey]`) maupun yang sudah ada di `draft[mod.selfKey]` agar tidak menampilkan user yang sama.
2. Menambahkan filter pencarian **Departemen** dan **Jabatan** (dengan tombol `Filter` kecil + panel collapsible + `Reset filter`) pada pemilih penyetuju pengganti.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-146](SE-146-ui-self-approval-dan-approval-history-modal.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — pengecualian user yang sama dan filter departemen/jabatan sudah jelas. | Langsung dikerjakan dengan level `mini` | user |

<!-- Level: mini — filter & excludeIds pada blok Penyetuju Pengganti -->

## Kriteria Selesai
- [x] Daftar pilihan pada `AsyncSelect` Penyetuju Pengganti mengecualikan pegawai yang sudah ada di `draft[mod.selfKey]` maupun di alur penyetuju utama aktif (`draft[mod.stageKey]`).
- [x] Tersedia tombol `Filter` kecil + panel `Select` Departemen dan Jabatan (serta `Reset filter`) untuk menyaring pencarian Penyetuju Pengganti.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah state `selfFilterDeptId`, `selfFilterPosId`, `isSelfFilterOpen` dan `selfExcludeSet` di `ApprovalSettingsPage.tsx`.
- [x] Sinkronkan agar memilih pegawai ke alur utama otomatis menghapusnya dari `selfKey` bila ada, dan perbarui UI blok Penyetuju Pengganti dengan tombol `Filter`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 14:35 — Filter Departemen/Jabatan dan pengecualian penyetuju utama pada Penyetuju Pengganti selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 14:25 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: mini`).

## Hasil
- Tujuan: Mencegah user yang sama muncul di Penyetuju Pengganti dan menyediakan filter Departemen & Jabatan.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (622ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-147`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
