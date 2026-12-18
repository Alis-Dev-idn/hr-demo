# SE-139: Fix Persistensi Pilihan Jenis Saat Switch & List Tabel Ceklis Infinite Scroll di Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-138 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 11:25 |

## Tugas
Memperbaiki bug dan memperbarui UI `ApprovalSettingsPage.tsx`:
1. **Fix bug switch jenis (`Pegawai` ↔ `Jabatan`)**: Jangan menghapus data draft jenis sebelumnya saat user berpindah jenis; pertahankan keduanya di state lokal selama editing, dan saat **Simpan** hanya kirim/simpan jenis yang sedang aktif per modul (`*PositionIds`/`*StopPositionId` atau `*EmployeeIds`).
2. **List tabel ceklis + infinite scroll**: Mengganti dropdown cari tunggal di area tambah penyetuju menjadi list tabel dengan checkbox (`Checkbox`), kolom cari (`SearchInput`), dan tombol `Filter` kecil (Departemen & Jabatan):
   - Jika `Pegawai`: tampilkan tabel informasi pegawai (Nama, NIP, Departemen, Jabatan) dengan `listEmployeesApi` + infinite scroll (`IntersectionObserver`).
   - Jika `Jabatan`: tampilkan tabel daftar jabatan (Nama, Level, Departemen) dengan pencarian + infinite scroll bertahap.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Pola infinite scroll tabel: `src/main/features/payroll/PayrollProcessForm.tsx`
- Tiket sebelumnya: [SE-138](SE-138-implementasi-ui-daftar-vertikal-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — perilaku switch jenis dan tampilan tabel ceklis infinite scroll jelas. | Langsung dikerjakan dengan level `standar` | user |

<!-- Level: standar — bugfix state switch + redesign area pilih penyetuju menjadi tabel ceklis infinite scroll -->

## Kriteria Selesai
- [x] Berpindah jenis `Pegawai` → `Jabatan` → `Pegawai` (atau sebaliknya) tidak menghilangkan pilihan sebelumnya di draft.
- [x] Saat Simpan, hanya jenis yang sedang aktif pada masing-masing modul yang disimpan ke backend (jenis non-aktif dikosongkan pada payload).
- [x] Area tambah penyetuju menampilkan list tabel dengan checkbox (informasi pegawai untuk `Pegawai`, daftar jabatan untuk `Jabatan`), kolom cari, tombol `Filter` kecil, dan infinite scroll.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbaiki `handleChangeFlowType` & `handleSubmit` pada `ApprovalSettingsPage.tsx`.
- [x] Ganti dropdown cari area tambah penyetuju menjadi tabel ceklis dengan infinite scroll (`listEmployeesApi` untuk Pegawai & bertahap untuk Jabatan).
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-14 11:25 — Bugfix persistensi switch jenis dan tabel ceklis infinite scroll selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; `CHANGELOG.md` diperbarui; tiket ditutup `done`.
- 2026-12-14 11:15 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Fix hilangnya data saat switch jenis (`Pegawai` ↔ `Jabatan`) & ubah pemilih penyetuju menjadi tabel ceklis dengan infinite scroll.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` — mempertahankan kedua array jenis di `draft` saat switch dan memfilter hanya jenis aktif saat `handleSubmit`; mengganti dropdown cari menjadi tabel ceklis (`Checkbox`) untuk `Pegawai` (`listEmployeesApi` + `IntersectionObserver`, limit 20) dan `Jabatan` (render bertahap 20 item + `IntersectionObserver`).
- Kontrak/Data: n/a — format `ApprovalRuleItemDto` tetap.
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (647ms). Global `npm.cmd run typecheck` masih gagal pada file lain di luar scope (`SE-137`).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-139`, `docs/tickets/_index.md`.
- Commit/versi: belum di-commit karena `npm.cmd run typecheck` global belum hijau (error pre-existing `SE-137`).
- Area berisiko untuk reviewer: Pastikan saat menyimpan banyak modul sekaligus, hanya jenis aktif per modul yang terkirim.
- Keputusan & asumsi: Limit fetch pegawai dan batch render jabatan diset 20 baris per muatan agar ringan.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
