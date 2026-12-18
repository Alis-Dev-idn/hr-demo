# SE-096: Reorder Grup Sidebar & Submenu Informasi Detail Saya (`MENU_ESS_PROFIL`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:10 |

## Tugas
1. Mengubah urutan grup menu di `Sidebar.tsx`:
   Dashboard → Kepegawaian → Absensi & Cuti → Payroll → Laporan & Analitik → Manajemen User & Akses → Pengaturan → Profil Saya.
2. Menjadikan `Profil Saya` sebagai grup menu dengan submenu `Profil Akun` (`/profile`) dan `Informasi Detail Saya` (`/profile/employee`, diatur via permission `MENU_ESS_PROFIL` `901` oleh Admin).
3. Membuat halaman `MyEmployeeProfilePage.tsx` untuk melihat & mengubah detail informasi pribadi pegawai.

## Kriteria Selesai
- [x] Urutan grup sidebar sesuai permintaan dan `Profil Saya` memiliki submenu `Profil Akun` & `Informasi Detail Saya`.
- [x] Halaman `/profile/employee` terhubung ke `GET/PATCH /employees/me` dan mematuhi izin `READ`/`UPDATE` `MENU_ESS_PROFIL`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Tambah `getMyEmployeeProfileApi` & `updateMyEmployeeProfileApi` di `employees.api.ts`.
- [x] Buat `src/pages/MyEmployeeProfilePage.tsx` dan daftarkan di `App.tsx` & `Topbar.tsx`.
- [x] Reorder grup & tambah grup `Profil Saya` di `Sidebar.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:15 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:10 — Level: standar — reorder sidebar & submenu profil detail pegawai. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Urutan sidebar diperbarui (`Dashboard → Kepegawaian → Absensi & Cuti → Payroll → Laporan & Analitik → Manajemen User & Akses → Pengaturan → Profil Saya`), serta submenu `Informasi Detail Saya` (`/profile/employee`) ditambahkan di bawah `Profil Saya` dengan kontrol hak akses `MENU_ESS_PROFIL` (`901`).
- Artefak: `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`, `src/App.tsx`, `src/features/employees/employees.api.ts`, `src/pages/MyEmployeeProfilePage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
