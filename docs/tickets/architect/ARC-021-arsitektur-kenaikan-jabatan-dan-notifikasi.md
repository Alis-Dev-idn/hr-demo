# ARC-021: Arsitektur Kenaikan Jabatan (Otomatis/Manual + Kode Warna) & Sistem Notifikasi

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-030 |
| Dari | Designer (DES-030) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:39 |

## Tugas
Merancang arsitektur teknis, skema database (`EmployeePromotion`, `Notification`, pengaturan jabatan ditunjuk & ambang hari kuning), permission submenu `107` (`MENU_KENAIKAN_JABATAN`), kalkulasi kode warna (`green`/`yellow`/`red`), dan kontrak REST API antara `hr-backend` dan `hr-frontend`.

## Referensi
- Desain: [UI-028](../../design/UI-028-kenaikan-jabatan-dan-notifikasi.md)
- Tiket induk: [DES-030](../desain/DES-030-kenaikan-jabatan-dan-notifikasi.md)

## Keputusan & Klarifikasi
Mengikuti keputusan di `DES-030`.

## Kriteria Selesai
- [x] Dokumen arsitektur `docs/adr/ADR-*` atau spesifikasi kontrak terbit dan terdaftar di index.
- [x] Skema DB, endpoint API, scoping otorisasi (Admin, Jabatan Ditunjuk, User bersangkutan), dan alur notifikasi terdefinisi jelas untuk SE Backend (`SE-053`) dan SE Frontend (`SE-071`).
- [x] Tiket handoff `SE-053` (`hr-backend`) dan `SE-071` (`hr-frontend`) dibuat.

## Checklist Pengerjaan
- [x] Baca `ARCHITECT_SKILL.md` dan `16-backend-api-data.md`.
- [x] Rancang skema Mongoose (`EmployeePromotion`, `Notification`, `SystemRule` extension) dan kalkulasi warna/tanggal target.
- [x] Rancang kontrak API (`/api/promotions/*`, `/api/notifications/*`, permission `107`).
- [x] Buat tiket SE (`SE-053` di `hr-backend`, `SE-071` di `hr-frontend`) dan tutup `ARC-021`.

## Log Progres
- 2026-12-10 13:40 — `ADR-016` terbit dan terdaftar di `docs/adr/_index.md`. Tiket `SE-053` (`hr-backend`) & `SE-071` (`hr-frontend`) dibuat. `ARC-021` ditutup `done`.

## Hasil
- Ringkasan: Arsitektur Kenaikan Jabatan (`107`), kalkulasi sinyal warna, scoping Admin/Jabatan Ditunjuk/User, dan sistem Notifikasi in-app selesai dirancang.
- Artefak: `docs/adr/ADR-016-kenaikan-jabatan-dan-notifikasi.md`
- Verifikasi: Checklist kualitas arsitektur terpenuhi; 0 file code disentuh.
- Handoff: `SE-053` (`hr-backend`) & `SE-071` (`hr-frontend`)
