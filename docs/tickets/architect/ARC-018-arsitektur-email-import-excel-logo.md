# ARC-018: Arsitektur Kirim Password Email, Skema Pegawai Lengkap, Import Excel Pegawai & Absensi, serta Multi-Logo Perusahaan

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-025 |
| Dari | Designer (DES-025) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:51 |

## Tugas
Menetapkan arsitektur teknis, ADR (`ADR-014`), dan kontrak API untuk:
1. Pengiriman password acak ke email via SMTP (`nodemailer`) dengan fallback password default pada Create User & Create Employee (account).
2. Ekstensi skema `Employee` untuk seluruh field dari `Data Karyawan Juli 2026-seluruh.xlsx` + `Nomor Rekening` & `KW/TKW`.
3. Endpoint 2-tahap (Preview & Apply) Import Excel Pegawai (termasuk auto-create Master Data & opsi buat akun user) dan Import Excel Absensi Harian (format matriks `ABSENSI KARYAWAN BTL.xlsx` + template baku).
4. Multi-Logo/Icon pada `CompanyProfile` (upload hingga 10MB/file, lebih dari 1 logo, set primary, delete).

## Referensi
- Desain UI: [UI-024](../../design/UI-024-password-email-import-excel-logo.md)
- Tiket Induk: [DES-025](../desain/DES-025-password-email-import-excel-logo-perusahaan.md)

## Keputusan & Klarifikasi
Lihat [DES-025](../desain/DES-025-password-email-import-excel-logo-perusahaan.md#keputusan--klarifikasi).

<!-- Level: penuh -->

## Kriteria Selesai
- [ ] `ADR-014` tertulis dan terdaftar di `docs/adr/_index.md`.
- [ ] Kontrak API (`docs/api-spec.md` / detail per domain) jelas dan siap diimplementasikan SE tanpa menebak.
- [ ] Tiket SE (`SE-038` di `hr-backend` & `SE-056` di `hr-frontend`) dibuat sebelum transisi.

## Checklist Pengerjaan
- [ ] Analisis struktur Excel aktual (`Data Karyawan Juli 2026-seluruh.xlsx`, `ABSENSI KARYAWAN BTL.xlsx`) & skema backend existing.
- [ ] Tulis `docs/adr/ADR-014-email-password-import-excel-multi-logo.md` dan daftarkan di `docs/adr/_index.md`.
- [ ] Buat tiket SE (`SE-038` backend & `SE-056` frontend) dan sinkronkan papan tiket.

## Log Progres
- 2026-12-09 10:51 — Tiket ARC-018 dibuat dan langsung dimulai (in-progress) pada rantai multi-peran dari DES-025.

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
