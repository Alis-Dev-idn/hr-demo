# SE-150: Pindahkan Pemilih Penyetuju Pengganti ke Modal Popup Berbentuk List Tabel Ceklis

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-149 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 15:15 |

## Tugas
Menyederhanakan blok **Penyetuju Pengganti (Saat Penyetuju Mengajukan Sendiri)** pada `ApprovalSettingsPage.tsx` menjadi baris ringkas dengan tombol **`Atur`**, yang membuka **Modal Popup** berisi daftar pilihan **list tabel dengan checkbox + pencarian + filter Departemen/Jabatan + infinite scroll** (mengecualikan pegawai yang sudah dipilih di alur utama).

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-149](SE-149-pindah-posisi-self-approval-sebelum-tabel.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — bentuk list tabel di dalam modal popup sudah jelas. | Langsung dikerjakan dengan level `standar` | user |

<!-- Level: standar — ubah pemilih Penyetuju Pengganti menjadi Modal popup + list tabel ceklis infinite scroll -->

## Kriteria Selesai
- [x] Blok **Penyetuju Pengganti** di halaman utama tampil ringkas (status/chips + tombol `Atur`).
- [x] Modal popup `"Atur Penyetuju Pengganti"` menampilkan daftar pegawai dalam bentuk list tabel dengan `Checkbox`, `SearchInput`, tombol `Filter` (Departemen & Jabatan), dan infinite scroll, mengecualikan penyetuju utama aktif.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah state & fetch infinite scroll (`selfEmpList`) untuk modal Penyetuju Pengganti di `ApprovalSettingsPage.tsx`.
- [x] Ganti blok inline Penyetuju Pengganti menjadi baris ringkas + `<Modal>` list tabel ceklis.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 15:15 — Modal popup list tabel ceklis Penyetuju Pengganti selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 15:05 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Membuat tampilan Penyetuju Pengganti lebih clean melalui baris ringkas + modal popup list tabel ceklis.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (613ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-150`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
