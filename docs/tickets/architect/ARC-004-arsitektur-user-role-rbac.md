# ARC-004: Arsitektur Frontend, Kontrak API, & Helper RBAC User, Role, dan Profile

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Severity | - |
| Induk | DES-004 |
| Dari | Designer (DES-004) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 11:22 |

## Tugas
Menyusun arsitektur teknis frontend, kontrak API (`docs/api-spec.md`), skema Zod, helper RBAC (`hasPermission`, `isSuperAdmin`, filter menu sidebar), dan pembaruan `docs/route-map.md` untuk implementasi menu Manajemen User (`201`), Role & Hak Akses + Master Permission (`202`), Sidebar Dinamis, dan Profil Saya (`/profile`).

## Referensi
- Desain: [UI-004](../../design/UI-004-user-role-profile.md)
- Tiket induk: [DES-004](../desain/DES-004-ui-user-role-profile.md)
- Backend source (`../hr-backend`): `src/modules/user/`, `src/modules/role/`, `src/helper/user-dto.helper.ts`, `src/routes/index.ts`

## Keputusan & Klarifikasi
Mengacu pada keputusan user di `DES-004`:
- Cakupan: `/users`, `/roles` (tab Role & Matriks + tab Master Permission), `/profile`, serta Sidebar & tombol aksi terfilter RBAC.

## Kriteria Selesai
- [x] `docs/api-spec.md` dibuat/diperbarui dengan kontrak lengkap endpoint Auth, Users (`/users`, `/users/me`), dan Role/Permission (`/role`, `/role/permission`).
- [x] `docs/route-map.md` diperbarui dengan struktur folder `src/features/users/`, `src/features/roles/`, `src/lib/rbac.ts`, komponen atomic baru, dan route `/users`, `/roles`, `/profile`.
- [x] Tiket handoff `SE-005` dibuat (`open`) dengan spesifikasi modul, tipe, dan kriteria selesai yang jelas.

## Checklist Pengerjaan
- [x] Verifikasi kontrak endpoint & DTO di `hr-backend` (`user.service.ts`, `role.service.ts`, `user-dto.helper.ts`).
- [x] Tulis `docs/api-spec.md` dan perbarui `docs/route-map.md`.
- [x] Buat tiket `SE-005` (`open`) untuk Software Engineer, tutup `ARC-004` (`done`), sinkronkan index.

## Log Progres
- 2026-12-03 11:24 — Kontrak API & route-map selesai disusun, SE-005 dibuat, ARC-004 ditutup (`done`).
- 2026-12-03 11:22 — Tiket dibuat dari handoff DES-004.

## Hasil
- Ringkasan: Kontrak API `/users`, `/users/me`, `/role`, `/role/permission` didokumentasikan di `docs/api-spec.md` dan arsitektur modul/route diperbarui di `docs/route-map.md`.
- Artefak: `docs/api-spec.md`, `docs/route-map.md`
- Verifikasi: n/a — dokumen arsitektur (terverifikasi terhadap kode `hr-backend`)
- Handoff: SE-005
