# DES-036: Redesign Daftar Vertikal & Area Tambah Penyetuju Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 10:55 |

## Tugas
Merancang ulang UI halaman Pengaturan Approval (`ApprovalSettingsPage`) sesuai 6 poin permintaan user:
1. Gabungkan panel "Berdasarkan Jabatan" dan "Berdasarkan Pegawai Terpilih" menjadi satu area tambah penyetuju di bawah daftar: dropdown jenis (`Pegawai` / `Jabatan`) + satu kolom cari.
2. Ganti chip dan baris "Alur" dengan satu daftar vertikal berurutan: `Pemohon` (tetap), lalu tiap penyetuju berisi nomor urut, nama, `"Jabatan · Departemen"`, pegangan geser, dan tombol hapus.
3. Pindahkan filter departemen dan jabatan ke tombol `"Filter"` kecil di samping kolom cari.
4. Header card: judul `"Alur persetujuan"` + subjudul sesuai menu, dropdown pemilihan menu di kanan.
5. Hapus judul menu yang berulang, label `"Terfilter departemen terpilih"` dan `"Lintas departemen"`, serta badge `"2 tahap"`.
6. Hanya ubah UI, format data yang disimpan tetap. Karena jabatan dan pegawai tidak bisa dicampur dalam satu alur (`*PositionIds` vs `*EmployeeIds`), pilihan jenis berlaku untuk seluruh alur menu terpilih.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-133](../software-engineer/SE-133-revisi-pengaturan-approval-per-dept-dan-pegawai.md)
- Desain sebelumnya: [UI-033](../../design/UI-033-select-target-page-pengaturan-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — 6 poin spesifikasi sudah eksplisit termasuk aturan pilihan jenis berlaku untuk seluruh alur dan format data disimpan tetap. | Langsung dirancang dengan level `standar` | user |

<!-- Level: standar — redesign UI halaman yang ada tanpa perubahan kontrak API -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-036 | done | UI-034 disetujui |
| 2 | Software Engineer | SE-138 | done | UI-034 diimplementasikan |
Jalur: Designer → Software Engineer · Level: standar · Mode: lanjut-terus
Dilewati: -

## Kriteria Selesai
- [x] Spesifikasi UI lengkap (`UI-034`) mencakup seluruh 6 poin permintaan user, komponen, state, motion, responsif, dan aksesibilitas.
- [x] `UI-034` terdaftar di `docs/design/_index.md` dengan status `disetujui`.
- [x] Tiket handoff `SE-138` dibuat dengan status `open` dan papan tiket sinkron.

## Checklist Pengerjaan
- [x] Audit komponen & token yang ada (`atoms`, `molecules`, `RolesPage` drag-drop).
- [x] Tulis spesifikasi `docs/design/UI-034-redesign-daftar-vertikal-pengaturan-approval.md` dan daftarkan di `docs/design/_index.md`.
- [x] Buat tiket handoff `SE-138` dan tutup `DES-036`.

## Log Progres
- 2026-12-14 10:55 — `UI-034` selesai & terdaftar; tiket `SE-138` dibuat; `DES-036` ditutup `done`.
- 2026-12-14 10:50 — Tiket dibuat dari permintaan langsung user (`peran: [Designer, Software Engineer]`, `level: standar`, `mode: lanjut-terus`).

## Hasil
- Ringkasan: Merancang ulang UI Pengaturan Approval (`UI-034`) menjadi daftar vertikal berurutan (`Pemohon` tetap + penyetuju `1..N` dengan drag-and-drop), satu area tambah penyetuju di bawah (dropdown jenis + kolom cari + tombol `Filter`), dan header ringkas `"Alur persetujuan"`.
- Artefak: `docs/design/UI-034-redesign-daftar-vertikal-pengaturan-approval.md`, `docs/design/_index.md`
- Verifikasi: n/a — dokumen desain
- Handoff: SE-138
