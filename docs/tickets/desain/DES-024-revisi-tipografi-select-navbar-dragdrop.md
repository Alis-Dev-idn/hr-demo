# DES-024: Revisi Tipografi (+3px), Input Select Departemen, Navbar Title, & Mobile Drag-Drop + Click-Order Approval

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | DES-023 |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 09:45 |

## Tugas
Revisi spesifikasi UI berdasarkan umpan balik user:
1. Naikkan ukuran tulisan yang terlalu kecil di seluruh halaman sebesar `+3px`.
2. Ganti pemilih kelompok departemen (dari pill button) menjadi `<Select>` standar (dan catat konvensi ini di `.agent/memory/project.md`).
3. Perbaiki bug judul navbar pada halaman Pengaturan Approval yang masih menampilkan `Dashboard`.
4. Pada Pengaturan Approval:
   - Perbaiki drag-and-drop hierarki jabatan agar responsif di mobile (Pointer Events `touch-none`) dan tampilkan indikator garis/slot tujuan drop yang jelas.
   - Hilangkan input `<Select>` "Batas Stop" pada kartu modul; ganti dengan penomoran urutan klik (`1`, `2`, `3`, ...) langsung pada pill jabatan yang diklik, di mana item terakhir menjadi batas stop otomatis.

## Referensi
- Desain induk: [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md)
- Konvensi: `.agent/memory/project.md`

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-024 | done | Revisi `UI-023` |
| 2 | Software Engineer | SE-051 | done | Implementasi revisi FE & build hijau |

Jalur: Designer → Software Engineer · Level: mini-standar · Mode: lanjut-terus

## Kriteria Selesai
- [x] `UI-023` diperbarui mencakup semua 4 poin revisi.
- [x] Tiket `SE-051` dibuat dan `DES-024` ditutup `done`.

## Checklist Pengerjaan
- [x] Update `docs/design/UI-023-approval-hirarki-orgchart-tree.md` dengan revisi tipografi `+3px`, `<Select>` departemen, mobile pointer drag-drop + drop indicator, dan click-order numbering (`1, 2, ...`).
- [x] Tutup `DES-024` dan handoff ke `SE-051`.

## Log Progres
- 2026-12-09 09:46 — `UI-023` diperbarui & `DES-024` ditutup `done`, handoff ke `SE-051`.
- 2026-12-09 09:45 — Tiket DES-024 dibuat dan langsung `in-progress`.

## Hasil
- Ringkasan: Revisi `UI-023` untuk skala teks +3px, input `<Select>` departemen, perbaikan judul navbar, mobile pointer drag-drop + drop indicator, dan click-order approval (`1, 2, ...`).
- Artefak: `docs/design/UI-023-approval-hirarki-orgchart-tree.md`
- Verifikasi: n/a — dokumen desain
- Handoff: SE-051
