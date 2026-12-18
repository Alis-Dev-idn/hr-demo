# DES-035: Ganti Grid Card Tiap Page Pengaturan Approval Menjadi Input Select Target Page

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 11:52 |

## Tugas
Pada bagian Pengaturan Approval (`ApprovalSettingsPage`), ganti bagian grid card tiap halaman/modul menjadi satu input `<Select>` untuk memilih target halaman/menu (`menu -> input target page`), sehingga tampilan lebih clean dan fokus pada satu modul yang sedang dikonfigurasi.

## Referensi
- Kode terkait: `src/pages/ApprovalSettingsPage.tsx`
- Konteks: `.agent/memory/project.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — instruksi jelas dan seluruh konvensi (`<Select>`, `project.md`, state `draft` per modul) sudah tersedia di repo | Mengganti grid 8 card menjadi 1 panel dengan `<Select>` pemilih target halaman/modul yang menampilkan info jumlah tahap pada opsi, sambil tetap menyimpan seluruh state modul di `draft` | kode & `project.md` |

<!-- Level: standar — Penyesuaian UI pada halaman yang ada tanpa perubahan kontrak API, tetap mengikuti alur Designer -> SE dengan UI spec tertulis. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-035 | done | Tiket induk rantai `[Desainer, Software Engineer]` |
| 2 | Software Engineer | SE-111 | done | Implementasi UI-033 & build hijau |
Jalur: Penyesuaian UI (`Designer -> SE`, QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus
Dilewati: QC — sesuai instruksi eksplisit user di `.agent/memory/project.md` (2026-12-02)

## Kriteria Selesai
- [x] Spesifikasi UI `UI-033` tertulis lengkap (arah kreatif, 1 konsep + alasan sesuai penyesuaian layar yang ada, layout, state, aksesibilitas, microcopy) dan lolos Uji Anti-Kaku.
- [x] `docs/design/_index.md` diperbarui dengan `UI-033` berstatus `disetujui`.
- [x] Tiket `SE-111` dibuat berstatus `open` untuk implementasi.

## Checklist Pengerjaan
- [x] Audit `src/pages/ApprovalSettingsPage.tsx` dan komponen `<Select>` yang sudah ada.
- [x] Susun spesifikasi UI di `docs/design/UI-033-select-target-page-pengaturan-approval.md`.
- [x] Daftarkan `UI-033` di `docs/design/_index.md`.
- [x] Buat tiket handoff `SE-111` dan tutup `DES-035`.

## Log Progres
- 2026-12-12 11:52 — Spesifikasi `UI-033` selesai dan didaftarkan di `docs/design/_index.md`. Tiket `SE-111` dibuat (`open`). `DES-035` ditutup (`done`).
- 2026-12-12 11:50 — Tiket dibuat (`in-progress`), Level: standar — penyesuaian layout halaman `ApprovalSettingsPage` dari multi-card ke single target-page `<Select>`. Audit `ApprovalSettingsPage.tsx` selesai.

## Hasil
- Ringkasan: Spesifikasi UI `UI-033` selesai untuk mengganti grid 8 kartu modul pada `ApprovalSettingsPage` menjadi satu panel dengan `<Select>` pemilih target halaman (`menu -> input target page`).
- Artefak: `docs/design/UI-033-select-target-page-pengaturan-approval.md`
- Verifikasi: n/a — dokumen spesifikasi UI
- Handoff: SE-111
