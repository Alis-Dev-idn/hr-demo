# SE-179: Pisahkan Kolom Departemen di Samping Nama pada Tabel Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | SE-178 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 07:25 |

## Tugas
Menampilkan **Departemen** sebagai kolom tersendiri di samping **Nama** pada tabel Master Jabatan di `MasterDataPage.tsx`.

## Referensi
- Tiket terkait: [SE-178](SE-178-ganti-level-jabatan-dengan-master-golongan.md)
- Kode terkait: `src/main/pages/settings/MasterDataPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Posisi kolom Departemen pada tabel Jabatan | Ditampilkan di kolom baru di samping kolom Nama. | user |

<!-- Level: mini — perubahan tampilan tabel 1 file di MasterDataPage.tsx -->

## Kriteria Selesai
- [x] Tabel Jabatan menampilkan kolom `Departemen` tepat di samping kolom `Nama` (`Kode` | `Nama` | `Departemen` | `Golongan` | `Status` | `Aksi`).
- [x] Badge `Dept:` pada kolom Golongan dihapus agar tidak duplikat.
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada `MasterDataPage.tsx`.

## Checklist Pengerjaan
- [x] Tambah kolom `Departemen` di `MasterDataPage.tsx` saat `tab === 'positions'` dan hapus badge `Dept:` lama
- [x] Verifikasi `vite build` & `tsc --noEmit` pada `MasterDataPage.tsx`
- [x] Update `CHANGELOG.md`, tutup `SE-179`, & commit

## Log Progres
- 2026-12-16 07:25 — Kolom `Departemen` dipisahkan di samping `Nama` pada tabel Jabatan, `vite build` lulus, tiket ditutup `done`.
- 2026-12-16 07:20 — Level: mini — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menampilkan Departemen pada kolom tersendiri di samping Nama pada tabel Master Jabatan.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/MasterDataPage.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (710ms); 0 error TypeScript pada `MasterDataPage.tsx`
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
