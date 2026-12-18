# SE-025: Perlebar Sidebar & Kontainer Konten Utama pada Layar Penuh

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:06 |

## Tugas
Memperlebar Sidebar pada desktop agar label menu panjang (seperti `Onboarding & Offboarding`, `Struktur Organisasi`) tidak terlihat sempit, serta memperlebar kontainer konten tengah di seluruh halaman pada layar penuh.

## Kriteria Selesai
- [x] Lebar Sidebar diperlebar (`w-72` / `288px`) agar label menu leluasa.
- [x] Kontainer konten utama seluruh halaman diperlebar ke `max-w-screen-2xl` pada layar penuh.
- [x] Typecheck & build `hr-frontend` lulus.

## Log Progres
- 2026-12-06 13:06 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi `0.5.3`, `CHANGELOG.md` diperbarui, tiket ditutup `done`.

## Hasil
- Tujuan: Memperlebar Sidebar & kontainer konten utama pada layar penuh.
- Perubahan: `src/components/organisms/Sidebar.tsx` (`w-72`), seluruh 19 halaman di `src/pages/*.tsx` (`max-w-screen-2xl`), `package.json` (`0.5.3`), `docs/CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-Cw0p1gFj.js` 791.74 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
