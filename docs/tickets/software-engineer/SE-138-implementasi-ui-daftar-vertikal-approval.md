# SE-138: Implementasi Redesign Daftar Vertikal & Area Tambah Penyetuju Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-036 |
| Dari | Designer (DES-036) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 11:05 |

## Tugas
Mengimplementasikan spesifikasi [UI-034](../../design/UI-034-redesign-daftar-vertikal-pengaturan-approval.md) pada `src/main/pages/settings/ApprovalSettingsPage.tsx` tanpa mengubah format data yang disimpan ke backend (`ApprovalRuleItemDto`).

## Referensi
- Spesifikasi UI: [UI-034](../../design/UI-034-redesign-daftar-vertikal-pengaturan-approval.md)
- Tiket Induk: [DES-036](../desain/DES-036-redesign-daftar-vertikal-pengaturan-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Mengikuti keputusan DES-036: pilihan jenis berlaku untuk seluruh alur, format data disimpan tetap. | - | DES-036 |

<!-- Level: standar — perubahan UI ApprovalSettingsPage tanpa perubahan kontrak API -->

## Kriteria Selesai
- [x] Header card menampilkan judul `"Alur persetujuan"` + subjudul sesuai menu dan dropdown pemilihan menu di kanan; judul menu berulang, label `"Terfilter departemen terpilih"`, `"Lintas departemen"`, dan badge `"2 tahap"` dihapus.
- [x] Daftar vertikal berurutan menampilkan `Pemohon` (tetap), lalu setiap penyetuju dengan nomor urut, nama, `"Jabatan · Departemen"`, pegangan geser (drag-and-drop pointer + keyboard), dan tombol hapus.
- [x] Satu area tambah penyetuju di bawah daftar berisi dropdown jenis (`Pegawai` / `Jabatan`) + satu kolom cari + tombol `"Filter"` kecil untuk filter departemen dan jabatan.
- [x] Pilihan jenis berlaku untuk seluruh alur modul terpilih dan format data yang disimpan tetap (`*PositionIds`, `*StopPositionId`, `*EmployeeIds`).
- [x] Verifikasi file berubah (`ApprovalSettingsPage.tsx` 0 error typecheck) dan `npx.cmd vite build` lulus; dicatat bahwa `npm.cmd run typecheck` global masih memiliki error pre-existing di file lain dari tiket `SE-137`.

## Checklist Pengerjaan
- [x] Baca `SOFTWARE_ENGINEER_SKILL.md` dan rules wajib (`02`, `17`, `20`).
- [x] Perbarui `ApprovalSettingsPage.tsx` sesuai `UI-034`.
- [x] Jalankan verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-14 11:05 — Implementasi `ApprovalSettingsPage.tsx` selesai; `npx.cmd vite build` lulus dan `ApprovalSettingsPage.tsx` 0 error typecheck; `CHANGELOG.md` diperbarui; tiket ditutup `done`.
- 2026-12-14 11:00 — Tiket `SE-138` berstatus `in-progress` (`kelas: fe`, `level: standar`).
- 2026-12-14 10:55 — Tiket dibuat dari handoff Designer (`DES-036`).

## Hasil
- Tujuan: Redesign UI Pengaturan Approval sesuai [UI-034](../../design/UI-034-redesign-daftar-vertikal-pengaturan-approval.md).
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` — daftar vertikal berurutan (`Pemohon` tetap + penyetuju dengan drag-and-drop pointer & keyboard), satu area tambah penyetuju (dropdown jenis + cari + tombol `Filter` kecil), dan header `"Alur persetujuan"` dengan dropdown menu di kanan.
- Kontrak/Data: n/a — format `ApprovalRuleItemDto` tetap.
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (1.95s). Global `npm.cmd run typecheck` masih gagal pada file lain di luar scope (`SE-137` yang masih `in-progress`).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), tiket `SE-138`, `DES-036`, `docs/tickets/_index.md`.
- Commit/versi: belum di-commit karena `npm.cmd run typecheck` global belum hijau (error pre-existing `SE-137`).
- Area berisiko untuk reviewer: Perpindahan jenis (`Pegawai` ↔ `Jabatan`) mengosongkan daftar jenis sebelumnya di draft agar hanya satu jenis yang tersimpan per alur.
- Keputusan & asumsi: Subjudul penyetuju `Pegawai` menampilkan `positionName` dari `employeeRefs` (atau `'Pegawai terpilih'` bila kosong) karena `ApprovalEmployeeRefDto` tidak menyertakan `departmentName`.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
