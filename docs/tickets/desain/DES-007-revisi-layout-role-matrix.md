# DES-007: Perbaikan Layout Matriks Permission Role & Default Accordion Tertutup

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 14:53 |

## Tugas
Merancang perbaikan layout item permission pada Role & Matriks (`RoleMatrixPanel`) agar rapi dan konsisten di mobile maupun desktop ketika nama permission panjang (seperti `102 MENU_STRUKTUR_ORGANISASI`), serta mengubah kondisi awal accordion grup modul agar tidak semuanya terbuka di awal.

## Referensi
- Desain sebelumnya: [UI-005](../../design/UI-005-rbac-accordion-dan-tema-hijau.md)
- Komponen terkait: `src/features/roles/RoleMatrixPanel.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Layout baris matriks & status awal accordion | Baris item memakai struktur 2-baris responsif (Baris 1: kode + nama + badge + tombol hapus; Baris 2: 4 checkbox CRUD sejajar 4 kolom di desktop & 2x2 di mobile) agar nama panjang tidak mematahkan checkbox. Semua grup accordion default tertutup (`false`) saat awal/pindah role. | Instruksi langsung user (ASCII layout + screenshot) |

<!-- Level: standar — penyesuaian UI terarah pada layar yang ada (1 konsep + alasan sesuai DESIGNER_SKILL.md Bagian 12) -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-007 | done | UI-007 selesai |
| 2 | Software Engineer | SE-010 | done | Implementasi & verifikasi build selesai |
Jalur: Designer → Software Engineer · Level: standar · Mode: lanjut-terus
Dilewati: QC (sesuai `.agent/memory/project.md`, tahap QC & unit test dilewati atas instruksi user 2026-12-02)

## Kriteria Selesai
- [x] Spesifikasi `UI-007` tertulis jelas untuk layout item matriks (mobile & desktop) dan perilaku default accordion tertutup.
- [x] `docs/design/_index.md` diperbarui dengan entri `UI-007`.
- [x] Tiket handoff `SE-010` dibuat sebelum beralih ke Software Engineer.

## Checklist Pengerjaan
- [x] Audit `RoleMatrixPanel.tsx` dan identifikasi akar masalah wrapping & `expandedGroups`
- [x] Tulis spesifikasi `docs/design/UI-007-revisi-layout-role-matrix.md`
- [x] Daftarkan `UI-007` di `docs/design/_index.md`
- [x] Tutup `DES-007` (`done`) dan buat tiket `SE-010` (`open`)

## Log Progres
- 2026-12-03 14:54 — Tinjau-diri: spesifikasi `UI-007` langsung menjawab masalah wrapping nama panjang dan default accordion terbuka; siap diimplementasikan SE tanpa menebak.
- 2026-12-03 14:54 — Spesifikasi `UI-007` selesai ditulis & didaftarkan di `docs/design/_index.md`; tiket handoff `SE-010` dibuat.
- 2026-12-03 14:53 — Level: standar — penyesuaian layout komponen existing yang membutuhkan spesifikasi UI-007 yang jelas untuk SE.
- 2026-12-03 14:53 — Audit `RoleMatrixPanel.tsx`: ditemukan `flex-wrap` + single-row flex menyebabkan badge `[Submenu]` dan checkbox `DELETE` turun ke baris baru saat nama menu panjang, serta `useEffect` mengisi `expandedGroups[g.parentCode] = true` secara default.
- 2026-12-03 14:53 — Adaptasi: eksplorasi 1 konsep + alasan karena berupa penyesuaian kecil pada layar yang sudah ada (`DESIGNER_SKILL.md` Bagian 12).

## Hasil
- Ringkasan: Spesifikasi `UI-007` selesai dibuat untuk perbaikan layout 2-baris responsif pada item matriks permission role dan default accordion grup modul tertutup.
- Artefak: [UI-007-revisi-layout-role-matrix.md](../../design/UI-007-revisi-layout-role-matrix.md)
- Verifikasi: n/a — dokumen desain
- Handoff: [SE-010](../software-engineer/SE-010-implementasi-revisi-role-matrix.md)
