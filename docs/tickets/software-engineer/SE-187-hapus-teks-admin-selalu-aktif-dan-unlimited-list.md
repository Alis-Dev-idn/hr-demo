# SE-187: Hapus Teks "Admin & SuperAdmin selalu aktif" di Pengaturan Approval & Label "Tanpa Batas (Unlimited)" di List Pegawai/User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 09:05 |

## Tugas
1. Menghilangkan badge/teks informasi `Admin & SuperAdmin selalu aktif` pada halaman Pengaturan Approval (`ApprovalSettingsPage.tsx`) tanpa mengubah logika/flow approval yang sudah ada.
2. Menghilangkan label informasi `Tanpa Batas (Unlimited)` pada `QuotaMeter` di halaman List Pegawai (`EmployeesPage.tsx`) dan List User (`UsersPage.tsx`).

## Referensi
- Kode terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`, `src/main/pages/employees/EmployeesPage.tsx`, `src/main/pages/users/UsersPage.tsx`, `src/main/components/molecules/QuotaMeter.tsx`
- Tiket terkait: [SE-180](SE-180-dashboard-kuota-ringkas-dan-search-navbar.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Apakah penghapusan "Admin & SuperAdmin selalu aktif" untuk UI saja atau juga menghapus logika bypass approval di BE & FE? | Hanya informasi teks saja, tidak mengubah flow/logika approval saat ini. Sekaligus hapus informasi `Tanpa Batas (Unlimited)` pada list pegawai maupun list user. | user |

<!-- Level: mini — perubahan UI/teks terisolasi pada 3 halaman tanpa perubahan logika bisnis maupun kontrak API -->

## Kriteria Selesai
- [x] Badge `Admin & SuperAdmin selalu aktif` tidak lagi tampil di `ApprovalSettingsPage.tsx` (dan tidak ada import/kode mati tersisa).
- [x] `QuotaMeter` pada `EmployeesPage.tsx` dan `UsersPage.tsx` tidak lagi menampilkan label `Tanpa Batas (Unlimited)` (`hideUnlimitedLabel`).
- [x] `npx.cmd vite build` lulus 0 error dan tidak ada error `tsc --noEmit` pada file yang diubah (`typecheck` global memiliki error pra-existing di luar scope).

## Checklist Pengerjaan
- [x] Periksa dan hapus badge `Admin & SuperAdmin selalu aktif` di `ApprovalSettingsPage.tsx`.
- [x] Periksa dan tambahkan `hideUnlimitedLabel` pada `QuotaMeter` di `EmployeesPage.tsx` dan `UsersPage.tsx`.
- [x] Jalankan verifikasi `typecheck` & `build`.
- [x] Update `CHANGELOG.md`, cek `route-map.md`, dan commit perubahan.

## Log Progres
- 2026-12-16 09:05 — Semua perubahan selesai; `vite build` lulus (923ms), 0 error `tsc` pada 3 file yang diubah; CHANGELOG & tiket diperbarui; status `done` (QC dilewati sesuai `project.md`).
- 2026-12-16 09:00 — Tiket dibuat (`in-progress`) setelah klarifikasi user; level `mini` (perubahan teks UI saja tanpa ubah logika/kontrak).

## Hasil
- Ringkasan: Menghapus badge `Admin & SuperAdmin selalu aktif` beserta import `ShieldCheck` yang tidak terpakai di `ApprovalSettingsPage.tsx`, serta menambahkan prop `hideUnlimitedLabel` pada `QuotaMeter` di `EmployeesPage.tsx` dan `UsersPage.tsx`. Logika & alur approval tidak diubah.
- Artefak: `src/main/pages/settings/ApprovalSettingsPage.tsx`, `src/main/pages/employees/EmployeesPage.tsx`, `src/main/pages/users/UsersPage.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-187-hapus-teks-admin-selalu-aktif-dan-unlimited-list.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 923ms`); `npm.cmd run typecheck` → 0 error pada file yang diubah (terdapat error pra-existing di file lain/`src/test/` di luar scope).
- Handoff: Ditutup oleh Software Engineer: perubahan UI/teks terisolasi selesai dan terverifikasi (`project.md` menonaktifkan tahap QC).
