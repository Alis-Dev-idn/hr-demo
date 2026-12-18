# SE-099: Guard Klik Backdrop Modal Global dengan Animasi Bounce

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:28 |

## Tugas
Menambahkan guard global pada komponen `Modal.tsx` agar klik di area luar (backdrop) tidak langsung menutup popup secara tidak sengaja, melainkan memicu animasi bounce halus sebagai pengingat agar menutup melalui tombol tutup (`X` / Batal).

## Kriteria Selesai
- [x] `Modal.tsx` secara default (`closeOnBackdropClick = false`) menahan klik backdrop dan memicu animasi bounce `.animate-dialog-bounce`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Tambah `@keyframes dialog-bounce` di `src/index.css`.
- [x] Update `src/components/organisms/Modal.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:33 — Fix animasi `animate-dialog-enter` yang terpicu ulang saat `isBouncing` selesai dengan memisahkan wrapper `animate-dialog-enter` (outer) dan `animate-dialog-bounce` (inner). `typecheck` & `build` lulus 0 error.
- 2026-12-12 06:30 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:28 — Level: mini — penambahan backdrop guard + bounce animation di `Modal.tsx` & `index.css`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Komponen `Modal` global kini menahan klik backdrop secara default (`closeOnBackdropClick = false`) dan memicu animasi bounce halus serta highlight tombol tutup (`X`) agar modal tidak tertutup tidak sengaja.
- Artefak: `src/components/organisms/Modal.tsx`, `src/index.css`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
