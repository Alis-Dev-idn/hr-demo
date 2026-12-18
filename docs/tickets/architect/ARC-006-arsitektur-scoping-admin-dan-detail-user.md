# ARC-006: Arsitektur Scoping Hak Akses Admin vs SuperAdmin, Grouping User, & Detail User

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-009 |
| Dari | Designer (DES-009) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:18 |

## Tugas
Menyusun kontrak API (`hr-backend` & `hr-frontend`), aturan otorisasi/scoping kepemilikan user (`createdBy`), pengelompokan daftar user untuk SuperAdmin, endpoint/query detail user beserta daftar bawahannya, serta proteksi role Admin agar tidak dapat mengubah role dirinya sendiri dan hanya dapat menetapkan role non-SuperAdmin & non-Admin pada bawahannya.

## Referensi
- Desain UI: [UI-009](../../design/UI-009-hierarki-user-dan-detail-user.md)
- Tiket induk: [DES-009](../desain/DES-009-hierarki-akses-admin-superadmin-dan-detail-user.md)
- Kontrak API saat ini: [api-spec.md](../../api-spec.md), [route-map.md](../../route-map.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Lihat DES-009 | 4 keputusan user tercatat di DES-009. | DES-009 |

## Kriteria Selesai
- [x] Kontrak API (`GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id`, `DELETE /api/users/:id`) terdokumentasi di `docs/api-spec.md`.
- [x] Peta route `/users/:id` terdokumentasi di `docs/route-map.md`.
- [x] Tiket `SE-012` (`open`) dibuat untuk handoff ke Software Engineer.

## Checklist Pengerjaan
- [x] Review kode backend `hr-backend/src/modules/user/user.service.ts` dan `user.schema.ts`
- [x] Tetapkan kontrak query/response scoping, `subordinatesCount`, dan `createdBy` filter
- [x] Update `docs/api-spec.md` dan `docs/route-map.md`
- [x] Buat tiket `SE-012` dan tutup `ARC-006`

## Log Progres
- 2026-12-03 16:20 — Kontrak API scoping `createdBy`, `topLevel`, `subordinatesCount`, dan proteksi role Admin didokumentasikan di `api-spec.md` & `route-map.md`. Tiket `SE-012` dibuat, `ARC-006` ditutup `done`. (Adaptasi: ADR tidak dibuat terpisah karena keputusan menggunakan field `createdBy` yang sudah ada di `epochAuditPlugin` tanpa migrasi skema DB.)
- 2026-12-03 16:18 — Tiket dibuat dari handoff DES-009.

## Hasil
- Ringkasan: Kontrak API & route `/users/:id` selesai ditetapkan; memanfaatkan field `createdBy` existing untuk isolasi data Admin dan grouping top-level SuperAdmin dengan `subordinatesCount`.
- Artefak: `docs/api-spec.md`, `docs/route-map.md`
- Verifikasi: n/a — dokumen arsitektur
- Handoff: SE-012
