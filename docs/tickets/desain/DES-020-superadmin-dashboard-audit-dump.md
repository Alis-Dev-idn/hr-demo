# DES-020: Pemisahan Menu & Dashboard SuperAdmin vs Admin, Log Aksi Admin, & Dump Data User

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Severity | - |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 12:15 |

## Tugas
Merancang spesifikasi UI/UX untuk:
1. Pemisahan daftar menu sidebar dan tampilan Dashboard untuk **SuperAdmin** di mode SaaS (hanya Dashboard Monitoring User & Kuota, Manajemen User & Role, Log Aksi Admin, serta Backup/Dump Data User — tanpa menu maupun data sensitif operasional HR).
2. Pada mode **Standalone** (tanpa SuperAdmin), menyediakan **2 item menu Dashboard** di sidebar: Dashboard HR (`/dashboard`) dan Dashboard Monitoring User (`/dashboard/monitoring`), serta akses Log Aksi & Dump Data.
3. Halaman **Log Aksi User/Admin** (`/audit-logs`) yang menampilkan aktivitas `CREATE`, `UPDATE`, `DELETE` (aktor, waktu, aksi, modul, target, perubahan dari -> menjadi).
4. Halaman **Backup / Dump Data User** (`/data-dump`) untuk memilih user/Admin dan mengunduh arsip `.zip` berisi file `.json` terpisah per koleksi.

## Referensi
- Requirement: User prompt langsung (multi-peran `[Desainer, Software Engineer]`, level `penuh`, mode `lanjut-terus`)
- Desain / ADR / API: `docs/design/UI-020-superadmin-dashboard-audit-dump.md` (akan dibuat)
- Tiket terkait: `hr-backend/docs/tickets/software-engineer/SE-031`, `hr-frontend/docs/tickets/software-engineer/SE-042`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Bentuk "menu dashboard ada 2" di mode Standalone | 2 item terpisah di sidebar: Dashboard HR (`/dashboard`) & Dashboard Monitoring User (`/dashboard/monitoring`) | user |
| 2026-12-08 | Detail pencatatan Log Aksi Admin (CREATE, UPDATE, DELETE) | Catat otomatis mutasi ke DB: waktu, aktor, role, aksi, modul, targetId, endpoint, statusCode, serta perubahan "dari apa menjadi apa" (field sensitif seperti password/token tetap disensor) | user |
| 2026-12-08 | Format file unduhan halaman Dump Data per User | Arsip `.zip` berisi file `.json` terpisah per koleksi (menggunakan `jszip`) | user |
| 2026-12-08 | Konfirmasi pemahaman cakupan penuh | Disetujui lanjut-terus: Desain -> Implementasi BE & FE + Postman | user |

<!-- Level: penuh — fitur lintas modul (RBAC, sidebar, dashboard, audit log, data dump) + keamanan data sensitif SaaS. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-020 | in-progress | Spesifikasi UI `UI-020` |
| 2 | Software Engineer (BE) | SE-031 (hr-backend) | menunggu | Audit log, monitoring summary, ZIP dump, Postman |
| 3 | Software Engineer (FE) | SE-042 (hr-frontend) | menunggu | Sidebar, 2 dashboard, halaman log & dump |
Jalur: Fitur lintas repo (Desain -> SE BE -> SE FE) · Level: penuh · Mode: lanjut-terus
Dilewati: QC & Unit Test — sesuai `.agent/memory/project.md` (instruksi eksplisit user)

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-020-superadmin-dashboard-audit-dump.md` dibuat lengkap dengan arah kreatif, eksplorasi konsep, user flow, wireframe, state, responsif, aksesibilitas, dan microcopy.
- [x] `docs/design/_index.md` diperbarui dengan entri `UI-020`.
- [x] Tiket handoff `SE-031` (`hr-backend`) dan `SE-042` (`hr-frontend`) dibuat.

## Checklist Pengerjaan
- [x] Riset struktur sidebar, dashboard, RBAC, dan backend model saat ini
- [x] Klarifikasi Awal Terpadu & konfirmasi pemahaman user
- [x] Audit token & komponen existing di `hr-frontend`
- [x] Susun `docs/design/UI-020-superadmin-dashboard-audit-dump.md`
- [x] Update `docs/design/_index.md` dan buat tiket handoff SE

## Log Progres
- 2026-12-08 12:17 — Spesifikasi `UI-020` selesai disusun, didaftarkan di `_index.md`, dan siap handoff ke Software Engineer (`SE-031` backend & `SE-042` frontend).
- 2026-12-08 12:15 — Tiket DES-020 dibuat (`in-progress`) setelah Klarifikasi Awal Terpadu disetujui user.

## Hasil
- Ringkasan: Spesifikasi UI `UI-020` untuk pemisahan menu & dashboard SuperAdmin vs Admin, 2 menu dashboard Standalone, halaman Log Aksi (`CREATE`/`UPDATE`/`DELETE` + diff), dan halaman Backup/Dump Data `.zip` selesai.
- Artefak: [UI-020-superadmin-dashboard-audit-dump.md](../../design/UI-020-superadmin-dashboard-audit-dump.md)
- Verifikasi: n/a — dokumen desain, lolos Uji Anti-Kaku & checklist kualitas `DESIGNER_SKILL.md`
- Handoff: `SE-031` (`hr-backend`) & `SE-042` (`hr-frontend`)
