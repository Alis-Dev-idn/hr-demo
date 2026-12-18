# SE-035: Perbaikan Mobile Sidebar Peek Saat Hidden & Fitur Perkecil (Collapse) Sidebar Desktop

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
| Update | 2026-12-06 23:06 |

## Tugas
1. Memperbaiki bug di `Sidebar.tsx` di mana sidebar mobile masih terlihat mengintip di tepi kiri saat `isOpen = false` akibat `ml-2.5` tidak ikut tergeser oleh `-translate-x-full`.
2. Menambahkan tombol perkecil/perluas (*collapse/expand*) pada sidebar desktop (`lg:w-20` vs `lg:w-72`) beserta dukungan mode ikon-saja pada `NavItem.tsx` dan grup menu.

## Kriteria Selesai
- [x] Saat `isOpen = false` di mobile, sidebar tersembunyi penuh (`-translate-x-[calc(100%+1.5rem)]` + `opacity-0`), tidak ada bagian yang mengintip.
- [x] Di desktop, tombol toggle memperkecil sidebar ke `w-20` (ikon terpusat + tooltip `title`) dan memperluas kembali ke `w-72`; klik grup menu saat collapsed otomatis memperluas sidebar dan membuka grup tersebut.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus tanpa error, versi di-bump (`0.11.2`), `CHANGELOG.md` diupdate, & di-commit.

## Checklist Pengerjaan
- [x] Update `src/components/molecules/NavItem.tsx` mendukung prop `collapsed`.
- [x] Update `src/components/organisms/Sidebar.tsx` (fix mobile off-screen transform + desktop collapse toggle + `resetSidebarState()`).
- [x] Verifikasi `npm.cmd run typecheck && npm.cmd run build`, bump versi, update `CHANGELOG.md`, tutup tiket, & commit.

## Log Progres
- 2026-12-06 23:06 — `npm.cmd run typecheck` & `npm.cmd run build` lulus (exit 0). Versi di-bump ke `0.11.2`, `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-06 23:05 — Memulai `SE-035` (`in-progress`). Akar masalah mobile: `ml-2.5` (10px) tersisa di layar karena `-translate-x-full` hanya menggeser 100% lebar elemen.

## Hasil
- Ringkasan: Memperbaiki off-screen transform mobile sidebar (`-translate-x-[calc(100%+1.5rem)] opacity-0`) serta menambahkan fitur collapse/expand sidebar desktop (`w-20` ↔ `w-72`) dan prop `collapsed` di `NavItem.tsx`.
- Artefak: `src/components/molecules/NavItem.tsx`, `src/components/organisms/Sidebar.tsx`, `package.json` (`0.11.2`), `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` → exit 0 · `npm.cmd run build` → exit 0 (3210 modules transformed)
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md` (instruksi user 2026-12-02).
