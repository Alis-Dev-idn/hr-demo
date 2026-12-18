# SE-054: Perbaikan Overflow Dashboard, Global Mobile Overflow-X, PageHeader Mobile, & Card Table Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:25 |

## Tugas
Memperbaiki 4 temuan UI:
1. **Dashboard Desktop**: Teks `Proses Onboarding/Offboarding` pada card *Ringkasan Organisasi & Pengaturan* keluar box — ringkas label menjadi `Onboarding / Offboard` dan tambahkan `min-w-0 break-words`.
2. **Global Mobile Overflow**: Cegah scroll/geser horizontal pada mobile dengan `overflow-x: clip` di `html, body` (`src/index.css`) dan `overflow-x-clip` + `min-w-0 max-w-full` di `DashboardLayout.tsx`.
3. **Detail User Mobile**: Perbaiki `PageHeader.tsx` (`min-w-0 max-w-full` menggantikan `shrink-0` pada wrapper `action`) agar deretan tombol aksi dapat wrap rapi di layar mobile tanpa meluber keluar konten.
4. **Absensi Mobile Card Table**: Hapus tampilan mobile 2-baris yang terlalu minim di `AttendanceLogPage.tsx` agar menggunakan sistem global card table yang menampilkan seluruh kolom secara lengkap & berlabel.

<!-- Level: standar — perbaikan bug lintas halaman & komponen global. -->

## Kriteria Selesai
- [x] Card *Ringkasan Organisasi & Pengaturan* di `DashboardPage.tsx` tidak overflow di semua ukuran layar.
- [x] Tidak ada geser horizontal (`overflow-x`) di mobile secara global (`DashboardLayout.tsx` & `index.css`).
- [x] Tombol aksi di `UserDetailPage.tsx` (via `PageHeader.tsx`) wrap rapi dalam batas layar mobile.
- [x] Daftar log absensi di `AttendanceLogPage.tsx` pada mode mobile menampilkan seluruh detail kolom (Pegawai, Tanggal, Shift, Masuk, Pulang, Durasi, Status, Aksi) sebagai card berlabel.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Perbaiki `onboardingCountLabel` di `id.ts` & `en.ts` + `DashboardPage.tsx`.
- [x] Tambahkan `overflow-x: clip` global di `src/index.css` & `DashboardLayout.tsx`.
- [x] Perbaiki `PageHeader.tsx` agar action wrapper tidak memaksa `shrink-0` melebihi lebar mobile.
- [x] Perbaiki `AttendanceLogPage.tsx` agar memakai global mobile card table.
- [x] Verifikasi `typecheck` & `build`.

## Log Progres
- 2026-12-09 10:28 — Seluruh 4 perbaikan selesai; `typecheck` & `build` hijau. Tiket ditutup `done`.
- 2026-12-09 10:25 — Level: standar — investigasi selesai (ditemukan akar masalah di `id.ts`, `DashboardLayout.tsx`, `PageHeader.tsx`, dan `AttendanceLogPage.tsx`). Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Perbaikan overflow `Onboarding / Offboard` di Dashboard, `overflow-x: clip` global di `index.css` + `DashboardLayout.tsx`, wrap tombol `PageHeader.tsx` di mobile, dan card table lengkap di `AttendanceLogPage.tsx`.
- Artefak: `src/config/i18n/{id.ts,en.ts}`, `src/pages/{DashboardPage.tsx,AttendanceLogPage.tsx}`, `src/index.css`, `src/components/templates/DashboardLayout.tsx`, `src/components/molecules/PageHeader.tsx`
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (built in 529ms).
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati, build hijau).
