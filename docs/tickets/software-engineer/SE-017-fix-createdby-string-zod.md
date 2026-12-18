# SE-017: Perbaikan Validasi `createdBy` String vs Object pada Daftar User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:15 |

## Tugas
Memperbaiki error validasi Zod di `hr-frontend` saat membuka menu Daftar User (`[ { "expected": "object", "code": "invalid_type", "path": [ "data", "items", 1, "createdBy" ], "message": "Invalid input: expected object, received string" } ]`).

## Referensi
- Skema FE: `src/features/users/users.schema.ts`
- Helper BE: `../hr-backend/src/helper/audit-lookup.helper.ts`

## Keputusan & Klarifikasi
tidak ada — bug reproduksi jelas dari pesan error Zod (`createdBy` bernilai string seperti `'system'` atau ID saat tidak ter-resolve ke objek `{ idUser, username }`).

## Kriteria Selesai
- [x] `createdBy` yang bernilai string (mis. `'system'`) tidak menyebabkan error validasi Zod pada daftar maupun detail user.
- [x] Typecheck & build produksi `hr-frontend` lulus.

## Checklist Pengerjaan
- [x] Periksa `audit-lookup.helper.ts` dan `users.schema.ts` + pemakaian `createdBy` di UI
- [x] Terapkan perbaikan yang paling bersih & kompatibel
- [x] Verifikasi `typecheck` & `build`, bump patch version, update `CHANGELOG.md`, tutup `SE-017`

## Log Progres
- 2026-12-06 12:15 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi di-bump ke `0.2.1`, `CHANGELOG.md` diperbarui, tiket ditutup `done` (QC dilewati sesuai `.agent/memory/project.md`).
- 2026-12-06 12:14 — Level: mini — bugfix terlokalisir pada kontrak `createdBy` di FE. Tiket `SE-017` dimulai.

## Hasil
- Tujuan: Menangani `createdBy` bertipe `string` (mis. `'system'`) pada `userDtoSchema` dan `UserDetailPage`.
- Perubahan: `src/features/users/users.schema.ts` (`z.union([auditActorSchema, z.string()])`), `src/pages/UserDetailPage.tsx` (guard tampilan `createdBy`), `package.json` (`0.2.1`), `docs/CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-Bvf70M5X.js` 641.54 kB).
- Dokumen diperbarui: `docs/CHANGELOG.md`, `package.json`, `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
