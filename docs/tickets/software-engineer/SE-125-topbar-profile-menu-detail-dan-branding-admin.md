# SE-125: Arahkan Pengaturan Menu Profil Navbar ke Detail Informasi & Batasi Branding & Tema untuk Admin

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:54 |

## Tugas
Perbarui popup menu profil pada `Topbar.tsx`:
1. Ubah tujuan menu `Pengaturan` (`t.nav.settings`) agar mengarah ke `/profile/employee` (`Informasi Detail Saya`), dengan fallback `/profile` jika tidak memiliki izin `MENU_ESS_PROFIL`.
2. Tampilkan menu `Branding & Tema` (`/settings/branding`) hanya jika pengguna adalah Admin / SuperAdmin.

## Referensi
- Kode terkait: `src/components/organisms/Topbar.tsx`, `src/lib/rbac.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — instruksi langsung dari user | Arahkan `settingsPath` ke `/profile/employee` (fallback `/profile`) dan guard link `/settings/branding` dengan `isAdminOrSuper` | user & `rbac.ts` |

<!-- Level: mini — Penyesuaian rute & visibilitas item menu di `Topbar.tsx`. -->

## Kriteria Selesai
- [x] Menu `Pengaturan` di popup profil `Topbar.tsx` mengarah ke `/profile/employee` (atau `/profile` jika tanpa izin `MENU_ESS_PROFIL`).
- [x] Menu `Branding & Tema` di popup profil `Topbar.tsx` hanya tampil untuk Admin / SuperAdmin.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `src/components/organisms/Topbar.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-125`.

## Log Progres
- 2026-12-12 13:54 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. Tiket ditutup `done`.
- 2026-12-12 13:52 — Tiket dibuat (`in-progress`), Level: mini.

## Hasil
- Tujuan: Mengarahkan menu Pengaturan di popup profil navbar ke Detail Informasi dan membatasi Branding & Tema di popup profil untuk Admin/SuperAdmin.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/Topbar.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: pembaruan menu profil Topbar selesai dan build lulus.
