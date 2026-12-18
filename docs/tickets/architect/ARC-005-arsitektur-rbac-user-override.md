# ARC-005: Arsitektur DB, Resolusi RBAC (Role + User Override), & Kontrak API

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Severity | - |
| Induk | DES-005 |
| Dari | Designer (DES-005) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 11:51 |

## Tugas
Merancang arsitektur database (`hr-backend`), aturan penggabungan hak akses (Role + User-level permission override), pelepasan ikatan `actions` dari Master Permission, dan kontrak API (`docs/api-spec.md`, ADR) untuk mendukung `UI-005`.

## Referensi
- Desain: [UI-005](../../design/UI-005-rbac-accordion-dan-tema-hijau.md)
- Tiket induk: [DES-005](../desain/DES-005-revisi-rbac-master-menu-dan-tema-hijau.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Model RBAC & dampak DB | Role + User-level override; hak akses tidak terikat di Master | DES-005 (user) |

<!-- Level: penuh — perubahan skema DB, kontrak API, dan logika otorisasi. -->

## Kriteria Selesai
- [x] ADR dibuat di `docs/adr/` dan terdaftar di `docs/adr/_index.md`.
- [x] `docs/api-spec.md` diperbarui dengan kontrak endpoint Role, Permission Master, dan User Permission Override.
- [x] Tiket handoff `SE-007` dibuat (`open`) dan terdaftar di `docs/tickets/_index.md`.

## Checklist Pengerjaan
- [x] Baca kode backend terkait (`user.model.ts`, `user.service.ts`, `auth.service.ts`, `role.schema.ts`, `permission.sync.ts`).
- [x] Tulis ADR keputusan skema MongoDB (`ADR-003`).
- [x] Perbarui `docs/api-spec.md` untuk payload/respons endpoint yang berubah/baru.
- [x] Buat tiket `SE-007`, sinkronkan index, dan tutup `ARC-005`.

## Log Progres
- 2026-12-03 11:55 — Gerbang Penutupan Architect selesai: `ADR-003` ditulis & didaftarkan, `api-spec.md` diperbarui, `SE-007` dibuat (`open`), `ARC-005` ditutup (`done`).
- 2026-12-03 11:51 — Tiket dibuat oleh Designer (`DES-005`), status `open`.

## Hasil
- Ringkasan: Desain skema MongoDB (`customPermissions` di `users`, `actions` opsional di `user_permissions`), aturan merge per `code`, dan kontrak API selesai.
- Artefak: `docs/adr/ADR-003-rbac-master-lepas-actions-dan-user-override.md`, `docs/api-spec.md`
- Verifikasi: n/a — dokumen arsitektur
- Handoff: `SE-007`
