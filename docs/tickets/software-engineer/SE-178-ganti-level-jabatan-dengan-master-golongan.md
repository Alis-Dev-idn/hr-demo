# SE-178: Ganti Input Level/Golongan Jabatan Menjadi Pilihan Master Golongan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-176 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 07:15 |

## Tugas
Mengganti input teks `Level / Golongan` pada form create/edit Master Jabatan di `MasterDataPage.tsx` menjadi dropdown pilihan dari Master Golongan (`gradeId`), serta menyesuaikan tampilan kolom Golongan pada tabel Jabatan.

## Referensi
- Tiket terkait: [SE-176](SE-176-hapus-sync-wilayah-profil-dan-master-golongan.md)
- Kode terkait: `src/main/pages/settings/MasterDataPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Input level/golongan pada create jabatan | Diganti menjadi pilihan dari Master Golongan (`gradeId`). | user |

<!-- Level: mini — perubahan lokal 1 file UI di MasterDataPage.tsx -->

## Kriteria Selesai
- [x] Form Jabatan tidak lagi menampilkan input teks `Level / Golongan`; diganti dengan `<Select>` **Golongan** dari Master Golongan.
- [x] Tabel Jabatan menampilkan kolom **Golongan** (`row.grade?.name || row.level || '—'`).
- [x] `vite build` lulus tanpa error dan tidak ada error TypeScript pada `MasterDataPage.tsx`.

## Checklist Pengerjaan
- [x] Perbarui `MasterDataPage.tsx` (hapus input teks `level` di tab `positions`, jadikan `<Select>` `Golongan`, & rapikan kolom tabel)
- [x] Verifikasi `vite build` & `tsc --noEmit` pada `MasterDataPage.tsx`
- [x] Update `CHANGELOG.md`, tutup `SE-178`, & commit

## Log Progres
- 2026-12-16 07:15 — Input teks `Level / Golongan` pada Jabatan diganti dengan `<Select>` Master Golongan, `vite build` lulus, tiket ditutup `done`.
- 2026-12-16 07:10 — Level: mini — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Mengganti input teks `Level / Golongan` pada create/edit Jabatan menjadi pilihan dari Master Golongan.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/MasterDataPage.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (614ms); 0 error TypeScript pada `MasterDataPage.tsx`
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
