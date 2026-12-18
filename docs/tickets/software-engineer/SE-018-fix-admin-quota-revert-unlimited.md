# SE-018: Perbaikan Bug Perubahan Kuota Admin Kembali ke Unlimited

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
| Update | 2026-12-06 12:18 |

## Tugas
Menyelidiki dan memperbaiki bug saat mengubah kuota Admin dari Unlimited ke nilai angka (mis. `3`): respons edit berhasil, namun nilai kuota kembali lagi ke Unlimited.

## Referensi
- Frontend API: `src/features/users/users.api.ts`

## Keputusan & Klarifikasi
tidak ada — akar masalah ditemukan di `users.api.ts`.

## Kriteria Selesai
- [x] Perubahan `userQuota` dari `null` (Unlimited) ke angka (mis. `3`) terkirim ke backend dan tersimpan permanen.
- [x] Typecheck & build `hr-frontend` lulus.

## Checklist Pengerjaan
- [x] Telusuri alur update `userQuota` di BE & FE (`createUserApi` & `updateUserApi` di `users.api.ts` sebelumnya tidak menyertakan `userQuota` di objek `body`)
- [x] Perbaiki akar masalah di `src/features/users/users.api.ts`
- [x] Verifikasi build, bump versi ke `0.2.2`, update `CHANGELOG.md`, tutup `SE-018`

## Log Progres
- 2026-12-06 12:18 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi di-bump ke `0.2.2`, `CHANGELOG.md` diperbarui, tiket ditutup `done` (QC dilewati sesuai `.agent/memory/project.md`).
- 2026-12-06 12:17 — Level: mini — bugfix terlokalisir pada update `userQuota`. Tiket `SE-018` dimulai.

## Hasil
- Tujuan: Memastikan `userQuota` dikirim pada request `POST /users` dan `PATCH /users/:id`.
- Perubahan: `src/features/users/users.api.ts`, `package.json` (`0.2.2`), `docs/CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-DSR4NPcl.js` 641.65 kB).
- Dokumen diperbarui: `docs/CHANGELOG.md`, `package.json`, `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
