# SE-024: Pertahankan Grup Sidebar Aktif Terbuka Saat Reload Halaman

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:04 |

## Tugas
Memastikan grup menu Sidebar yang berisi rute aktif saat ini (`pathname`) otomatis tetap terbuka saat halaman di-reload, sementara grup lainnya tetap tertutup secara default.

## Kriteria Selesai
- [x] Saat halaman di-reload di rute mana pun (`/users`, `/roles`, `/attendance/*`, `/employees/*`, `/settings/*`, `/reports/*`), grup Sidebar terkait otomatis terbuka.
- [x] Typecheck & build `hr-frontend` lulus.

## Log Progres
- 2026-12-06 13:04 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi `0.5.2`, `CHANGELOG.md` diperbarui, tiket ditutup `done`.

## Hasil
- Tujuan: Grup Sidebar aktif tetap terbuka saat reload halaman.
- Perubahan: `src/components/organisms/Sidebar.tsx`, `package.json` (`0.5.2`), `docs/CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-fUCJb7Tj.js` 791.47 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
