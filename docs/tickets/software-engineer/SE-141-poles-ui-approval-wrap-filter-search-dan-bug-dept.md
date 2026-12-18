# SE-141: Poles UI Flowchart Wrap, Tombol Filter Netral, SearchInput Icon & Bug Reset Jenis Saat Ganti Departemen

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-140 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 11:50 |

## Tugas
Memoles UI Pengaturan Approval dan memperbaiki bug:
1. Kartu alur (`Pemohon` dan penyetuju): lebar mengikuti isi (`w-auto`) agar nama dan jabatan tidak terpotong.
2. Kartu `Pemohon`: hapus teks `"Pengaju permohonan"` dan badge `"Tetap"`, pertahankan border garis putus-putus.
3. Tombol `Filter`: ubah dari oranye (`secondary`) ke outline netral (`ghost` + `bg-white border-border rounded-xl`), setinggi dan segaya dropdown, tampilkan jumlah filter aktif jika ada.
4. Kolom cari (`SearchInput` / `Input`): tampilkan ikon kaca pembesar di kiri (`z-10` agar tidak tertutup `bg-white` input).
5. Alur dengan banyak penyetuju: gunakan `flex-wrap` agar kartu turun ke baris baru tanpa scroll horizontal, dan sesuaikan hit-testing drag-and-drop 2D (`clientX`, `clientY`).
6. Pastikan multi-pegawai didukung dan perbaiki bug: saat memilih `Pegawai` lalu mengganti departemen di atas, pilihan jenis tidak otomatis reset kembali ke `Jabatan` kecuali departemen tujuan memang sudah menyimpan aturan `Jabatan`.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Komponen terkait: `src/main/components/molecules/SearchInput.tsx`, `src/main/components/atoms/Input.tsx`
- Tiket sebelumnya: [SE-140](SE-140-flowchart-horizontal-drag-drop-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — seluruh 5 poin poles UI dan bug reset jenis saat ganti departemen sudah jelas. | Langsung dikerjakan dengan level `standar` | user |

<!-- Level: standar — poles UI & bugfix state flow type -->

## Kriteria Selesai
- [x] Kartu alur tidak memotong nama/jabatan dan turun ke baris baru (`flex-wrap`) tanpa scroll horizontal.
- [x] Kartu `Pemohon` hanya menampilkan ikon + `"Pemohon"` dengan garis putus-putus.
- [x] Tombol `Filter` menggunakan outline netral setinggi dropdown + badge jumlah filter aktif.
- [x] Ikon kaca pembesar `SearchInput` tampil jelas di kiri.
- [x] Mengubah departemen saat mode `Pegawai` tidak mereset jenis kembali ke `Jabatan` untuk departemen yang belum dikonfigurasi.
- [x] `ApprovalSettingsPage.tsx`, `SearchInput.tsx`, `Input.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbaiki `z-10` ikon kiri/kanan pada `Input.tsx` dan `SearchInput.tsx`.
- [x] Poles kartu alur (`flex-wrap`, `w-auto`, kartu `Pemohon`, tombol `Filter` netral) dan drag-drop 2D pada `ApprovalSettingsPage.tsx`.
- [x] Perbaiki `handleSelectDepartment` agar mempertahankan `flowTypeByModule` jika departemen tujuan belum punya aturan tersimpan.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-14 11:50 — Poles UI alur (`flex-wrap`, `w-auto`, kartu `Pemohon`, tombol `Filter` netral), fix `SearchInput`/`Input` `z-10`, dan fix `handleSelectDepartment` selesai; verifikasi lulus; tiket ditutup `done`.
- 2026-12-14 11:40 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Poles 5 poin UI alur persetujuan & perbaiki bug reset jenis saat ganti departemen.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` (`flex-wrap`, `w-auto`, kartu `Pemohon` ringkas, drag-drop 2D, tombol `Filter` outline netral `ghost`, dan `handleSelectDepartment` mempertahankan jenis), `src/main/components/molecules/SearchInput.tsx` & `src/main/components/atoms/Input.tsx` (`z-10` ikon).
- Kontrak/Data: n/a — format `ApprovalRuleItemDto` tetap.
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage|SearchInput|atoms/Input"` → 0 error; `npx.cmd vite build` → sukses (618ms). Global `npm.cmd run typecheck` masih gagal pada file lain di luar scope (`SE-137`).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-141`, `docs/tickets/_index.md`.
- Commit/versi: belum di-commit karena `npm.cmd run typecheck` global belum hijau (error pre-existing `SE-137`).
- Area berisiko untuk reviewer: -
- Keputusan & asumsi: `z-10` ditambahkan pada ikon `SearchInput` dan `Input` agar tidak tertutup background `bg-white` input.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
