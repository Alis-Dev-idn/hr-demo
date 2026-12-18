# SE-060: Hapus Isi Default Urutan Hierarki Approval & Ganti Pilihan Jabatan Modul dengan Input Select

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 14:56 |

## Tugas
Memperbaiki `ApprovalSettingsPage.tsx` agar:
1. Daftar `Urutan Hierarki Jabatan` tidak otomatis terisi seluruh jabatan aktif secara default (`normalizeHierarchy` hanya memuat ID yang tersimpan & aktif); user menambahkan sendiri jabatan yang dibutuhkan lewat komponen `<Select>` yang searchable, lalu dapat mengurutkan (drag / naik / turun) atau menghapusnya. Opsi scope `Default (Semua Departemen)` tetap dipertahankan.
2. Pada 4 modul approval (`Absensi (WFA / WFH)`, `Cuti & Izin`, `Lembur`, `Shift & Jadwal`), deretan tombol semua jabatan diganti dengan `<Select>` (berisi jabatan yang ada di `Urutan Hierarki` dan belum dipilih) serta daftar chip urutan bernomor (`1.`, `2.`, …) yang ringkas dan dapat dihapus.

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Bagian "hilangkan default" yang dimaksud | Hilangkan isi default daftar jabatan di Urutan Hierarki (mulai kosong, user tambah via Select); opsi scope `Default (Semua Departemen)` tetap dipertahankan | user |
| 2026-12-09 | Sumber pilihan Select pada 4 modul | Hanya menampilkan jabatan yang sudah ditambahkan di Urutan Hierarki, lalu ditampilkan sebagai chip urutan bernomor (`1, 2, ...`) yang bisa dihapus | user |

<!-- Level: standar -->

## Kriteria Selesai
- [x] `normalizeHierarchy` tidak lagi mengisi otomatis semua jabatan aktif; hanya menyimpan ID yang valid & aktif.
- [x] Panel kiri `Urutan Hierarki Jabatan` memiliki `<Select>` untuk menambah jabatan + tombol hapus per item (yang juga membersihkan ID terkait dari 4 modul jika dihapus) + empty state bila belum ada jabatan dipilih.
- [x] 4 modul di panel kanan memakai `<Select>` (dari `orderedPositions` yang belum dipilih) + chip bernomor urut (`1`, `2`, …) dengan tombol hapus (`×`) per tahap.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` di `hr-frontend` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `normalizeHierarchy` & state helper (`addHierarchyPosition`, `removeHierarchyPosition`, `addModulePosition`, `removeModulePosition`) di `ApprovalSettingsPage.tsx`.
- [x] Ganti UI daftar hierarki kiri (tambah `<Select>` + tombol hapus + empty state) dan 4 kartu modul kanan (`<Select>` + chip bernomor).
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-09 14:56 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`).
- 2026-12-09 14:55 — Tiket `SE-060` dibuat (`in-progress`) setelah klarifikasi dengan user. Level: `standar`.

## Hasil
- Tujuan: Menghilangkan isi default daftar jabatan pada `Urutan Hierarki Jabatan` dan mengganti deretan tombol jabatan di 4 modul approval dengan `<Select>` + chip bernomor urut.
- Kelas perubahan: `fe`
- Perubahan: `src/pages/ApprovalSettingsPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` → 0 error; `npm.cmd run build` (`vite build`) → 0 error.
- Usulan commit: `refactor(approval): gunakan select tanpa default hierarki pada pengaturan approval (SE-060)`
- Handoff: Ditutup oleh Software Engineer sesuai `project.md`.
