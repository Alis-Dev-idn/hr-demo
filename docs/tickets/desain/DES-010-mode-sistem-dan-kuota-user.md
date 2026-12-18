# DES-010: Mode Sistem (Standalone vs SaaS) dan UI Kuota User

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:09 |

## Tugas
Merancang spesifikasi UI untuk mendukung mode sistem (`standalone` vs `saas`) dan tampilan serta pengaturan kuota user secara lengkap di frontend (`hr-frontend`), agar selaras dengan backend (`hr-backend`).

## Referensi
- Desain sebelumnya: [UI-009](../../design/UI-009-hierarki-user-dan-detail-user.md)
- Konteks kode: `.agent/context/src-users-roles.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Penentuan mode sistem (`standalone` vs `saas`) | Opsi 1a: `APP_MODE=standalone\|saas` di `.env` BE, diekspos ke FE lewat endpoint auth/config & `/users/me`. Mode `standalone` meniadakan `SuperAdmin`, `Admin` setara `SuperAdmin` tanpa kuota. | User |
| 2026-12-06 | Aturan hitung kuota user pada mode `saas` | Opsi 2a: Menghitung user aktif (`isActive: true`) yang dibuat oleh Admin (`createdBy === admin.idUser`). | User |
| 2026-12-06 | Default kuota & penurunan kuota oleh `SuperAdmin` | Opsi 3a: `userQuota: null` = unlimited, `0` = tidak bisa buat user. Soft cap saat kuota diturunkan di bawah jumlah aktif saat ini. | User |
| 2026-12-06 | Cakupan tampilan & pengaturan kuota di UI FE | Opsi 4a: Paket lengkap (`UsersPage` banner/kolom, `UserFormModal` indikator/input, `UserDetailPage` panel pengaturan kuota, `ProfilePage` ringkasan kuota; tersembunyi di `standalone`). | User |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-010 | done | Spesifikasi `UI-010` selesai & disetujui |
| 2 | Architect | ARC-008 | done | ADR-005 + `api-spec.md` selesai |
| 3 | Software Engineer | SE-016 | done | Implementasi `hr-backend` & `hr-frontend` selesai & terverifikasi build |
Jalur: Designer → Architect → Software Engineer · Level: penuh · Mode: lanjut-terus
Dilewati: PM, Security, QC (sesuai input user & `project.md` bahwa unit test/QC dilewati kecuali diminta)

## Kriteria Selesai
- [x] Spesifikasi `docs/design/UI-010-mode-sistem-dan-kuota-user.md` lengkap (arah kreatif, ≥ 2 konsep, user flow, wireframe, komponen, semua state, motion, signature detail, microcopy, responsif, aksesibilitas).
- [x] Terdaftar di `docs/design/_index.md` dengan status `disetujui`.
- [x] Tiket handoff `ARC-008` dibuat dengan status `open`.

## Checklist Pengerjaan
- [x] Audit token (`src/index.css`) dan komponen atomic (`src/components/`)
- [x] Eksplorasi konsep & susun `docs/design/UI-010-mode-sistem-dan-kuota-user.md`
- [x] Daftarkan `UI-010` di `docs/design/_index.md`
- [x] Buat tiket `ARC-008` dan tutup `DES-010`

## Log Progres
- 2026-12-06 12:09 — `UI-010` selesai, terdaftar di `docs/design/_index.md`. Handoff ke Architect (`ARC-008`). Tiket ditutup `done`.
- 2026-12-06 12:08 — Level: penuh — menyentuh otorisasi (standalone vs saas), kontrak API BE-FE, dan multi-halaman UI. Klarifikasi Awal Terpadu disetujui user (`1a, 2a, 3a, 4a`). Tiket dimulai.

## Hasil
- Ringkasan: Spesifikasi UI lengkap untuk mode `standalone` vs `saas` dan tampilan + pengaturan kuota user (`QuotaMeter`, `UsersPage`, `UserFormModal`, `UserDetailPage`, `ProfilePage`).
- Artefak: [UI-010](../../design/UI-010-mode-sistem-dan-kuota-user.md)
- Verifikasi: n/a — dokumen desain
- Handoff: [ARC-008](../architect/ARC-008-arsitektur-mode-sistem-dan-kuota-user.md)
