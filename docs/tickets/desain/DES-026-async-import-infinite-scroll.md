# DES-026: Desain UI Import Excel Asinkron (Progress Worker, Infinite Scroll, Server Search) & Fix Dropdown Role

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 11:23 |

## Tugas
Merancang pembaruan UI pada `EmployeeExcelImportModal` dan `AttendanceExcelImportModal` untuk mendukung:
1. Tahap *Processing Job* asinkron saat Python worker mem-parse file Excel di belakang layar (progress indicator + status).
2. *Server-side Search*, filter status, dan *Infinite Scroll* pada tabel preview agar mampu menampilkan ribuan baris tanpa membebani DOM.
3. Perbaikan dropdown Role Default pada `EmployeeExcelImportModal` agar memuat seluruh role yang tersedia.

## Referensi
- Spesifikasi sebelumnya: [UI-024](../../design/UI-024-password-email-import-excel-logo.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Penyimpanan preview & file upload/export | Opsi 1: File asli di-stream ke Disk (`STORAGE_MODE=standalone`) atau S3 (`STORAGE_MODE=kube`); hasil preview di-cache di Redis (TTL 30 menit, auto-hapus setelah apply) | User |

<!-- Level: penuh -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-026 | done | Tiket induk |
| 2 | Architect | ARC-019 | done | ADR-015 selesai |
| 3 | Software Engineer | SE-039 (BE/Worker), SE-057 (FE) | done | Build, typecheck, & py_compile hijau |
Jalur: Fitur baru · Level: penuh · Mode: lanjut-terus
Dilewati: PM, Security, QC — sesuai `project.md`.

## Kriteria Selesai
- [ ] `UI-025` selesai dan terdaftar di `docs/design/_index.md`.
- [ ] Tiket `ARC-019` dibuat sebelum transisi.

## Checklist Pengerjaan
- [ ] Susun `docs/design/UI-025-async-import-infinite-scroll.md` & update `docs/design/_index.md`.
- [ ] Tutup `DES-026` dan buat `ARC-019`.

## Log Progres
- 2026-12-09 11:23 — Tiket DES-026 dibuat (in-progress) setelah kesepakatan diskusi arsitektur.

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
