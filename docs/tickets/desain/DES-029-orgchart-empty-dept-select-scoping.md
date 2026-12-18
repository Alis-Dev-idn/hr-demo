# DES-029: Perbaikan Struktur Organisasi (Empty State Tim, Select Departemen + Max-Height + Paging, & Scoping Role)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 15:14 |

## Tugas
Merancang perbaikan halaman Struktur Organisasi (`OrgChartPage` & `OrgHierarchyTree`) serta pembatasan akses departemen berbasis Role:
1. Tab **Hierarki Tim**: bila belum ada tim/leader (`rootLeaders.length === 0`), jangan tampilkan daftar pegawai mandiri maupun banner info; tampilkan `EmptyState` ringkas.
2. Tab **Per Departemen**: ganti tampilan semua departemen sekaligus menjadi `<Select>` pilih departemen, daftar pegawai dibatasi `max-height` + scroll internal serta paging (`12` data/halaman).
3. **Scoping Departemen**: user di luar departemen tidak boleh melihat departemen lain kecuali memiliki permission Role (`106 — MENU_STRUKTUR_SEMUA_DEPARTEMEN`, atau `Admin`/`SuperAdmin`).

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Mekanisme izin Role melihat semua departemen | Tambah permission baru di Matriks Role (`106 — MENU_STRUKTUR_SEMUA_DEPARTEMEN`, aksi `READ`), Admin & SuperAdmin otomatis diizinkan | user |
| 2026-12-09 | Perilaku kosong Hierarki Tim & Select Per Departemen | Tab Hierarki Tim: `EmptyState` tanpa daftar pegawai mandiri; Tab Per Departemen: wajib pilih 1 departemen via `<Select>`, `max-height` + paging 12 data/halaman | user |

<!-- Level: standar -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-029 | done | `UI-027` disetujui |
| 2 | Software Engineer | SE-044 (BE) & SE-061 (FE) | done | Build BE & FE hijau |

Jalur: Penyesuaian Fitur (Designer → SE) · Level: standar · Mode: lanjut-terus
Dilewati: QC (sesuai `project.md`)

## Kriteria Selesai
- [x] Spesifikasi `UI-027` tertulis di `docs/design/UI-027-orgchart-empty-dept-select-scoping.md` dan terdaftar di `_index.md`.
- [x] Tiket handoff SE dibuat di `hr-backend` (`SE-044`) dan `hr-frontend` (`SE-061`), lalu `DES-029` ditutup (`done`).

## Checklist Pengerjaan
- [x] Tulis `UI-027` mencakup layout tab Hierarki Tim, tab Per Departemen (`<Select>`, `max-height`, `<Pagination>`), dan aturan permission `106`.
- [x] Daftarkan `UI-027` di `docs/design/_index.md`.
- [x] Buat `SE-044` & `SE-061`, tutup `DES-029`.

## Log Progres
- 2026-12-09 15:14 — `UI-027` disetujui, `SE-044` & `SE-061` dibuat, `DES-029` ditutup (`done`).
- 2026-12-09 15:13 — Tiket `DES-029` dibuat (`in-progress`) setelah Klarifikasi Awal Terpadu selesai. Level: `standar`.

## Hasil
- Ringkasan: Spesifikasi `UI-027` untuk perbaikan Struktur Organisasi (empty state tim, `<Select>` departemen + `max-height` + paging 12/halaman, dan permission `106`) selesai disusun.
- Artefak: `hr-frontend/docs/design/UI-027-orgchart-empty-dept-select-scoping.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `SE-044` (`hr-backend`) & `SE-061` (`hr-frontend`)
