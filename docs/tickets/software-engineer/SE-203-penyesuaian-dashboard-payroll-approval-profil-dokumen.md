# SE-203: Penyesuaian Dashboard SaaS, Komponen & Struktur Gaji, Approval, Payroll Supervisor, Profil Wilayah, & Dokumen Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 11:05 |

## Tugas
Menyesuaikan frontend `hr-frontend` untuk 6 area:
1. **Dashboard SuperAdmin SaaS (`MonitoringDashboardView`)**: Sembunyikan card `totalSubUsers` dan `totalRoles`; tambahkan chart limit user & pegawai per admin tenant.
2. **Komponen & Struktur Gaji (`PayrollComponentsPage`)**: Lock select pegawai saat "Atur Gaji" dibuka dari aksi baris; hapus input kode saat tambah komponen gaji (auto-generate dari backend).
3. **Pengaturan Approval (`ApprovalSettingsPage`)**: Perlebar select mode multiple approval (`Salah satu` / `Semua`) agar teks tidak terpotong.
4. **Payroll (`PayrollProcessForm`, `permissions.data.ts`, `SubmenuCapabilityTree`)**: Sembunyikan bagian "Penanggung Jawab / Supervisor Slip Gaji (Opsional)" untuk non-admin kecuali memiliki izin `SUPERVISOR` pada `MENU_PROSES_PAYROLL` (`301`).
5. **Profil Perusahaan (`CompanyProfilePage`)**: Aktifkan `isSearchable` pada 4 select Wilayah & Kode Pos (Provinsi, Kabupaten/Kota, Kecamatan, Desa/Kelurahan).
6. **Dokumen & Kontrak Pegawai (`EmployeeDocumentsPage`, `ContractsPage`)**:
   - Non-admin yang diberi akses `CREATE` otomatis mengisi & mengunci pegawai ke dirinya sendiri.
   - Admin masih memilih pegawai dan mendapat checkbox "Izinkan pegawai mengubah/menghapus" (default `false`).
   - Tombol hapus/aksi terkunci jika item milik pegawai lain atau `allowEmployeeModify === false` bagi non-admin (meski punya izin `DELETE`).

## Referensi
- Requirement: Permintaan user langsung (2026-12-17)
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-149-penyesuaian-komponen-payroll-dokumen.md`

## Keputusan & Klarifikasi
<!-- Level: standar — menyentuh UI, otorisasi, dan integrasi backend (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Mekanisme guard modifikasi/hapus pada Dokumen & Kontrak Pegawai yang diinput Admin/Tenant? | Tambah opsi/checkbox "Izinkan pegawai mengubah/menghapus" saat Admin input dokumen/kontrak (default: tidak boleh), plus kunci data milik pegawai lain bagi non-admin | user |

## Kriteria Selesai
- [x] Card `totalSubUsers` & `totalRoles` tidak tampil di `MonitoringDashboardView` dan chart limit user & pegawai per admin tenant tampil rapi.
- [x] Select pegawai terkunci saat edit/atur gaji dari aksi baris di tab Struktur Gaji, dan input Kode tidak tampil saat tambah komponen gaji.
- [x] Select `Salah satu` / `Semua` pada `ApprovalSettingsPage` tidak terpotong.
- [x] Bagian Penanggung Jawab / Supervisor Slip Gaji hanya muncul bagi Admin/SuperAdmin atau role dengan izin `SUPERVISOR`.
- [x] Select Wilayah & Kode Pos di `CompanyProfilePage` mendukung pencarian cepat (`isSearchable`).
- [x] Non-admin pada Dokumen & Kontrak Pegawai terkunci ke pegawai sendiri saat tambah, Admin memiliki checkbox `allowEmployeeModify`, dan guard hapus/ubah bekerja sesuai aturan.
- [x] `tsc --noEmit` (file terdampak di `src/main/`) dan `vite build` lulus dengan 0 error.
- [x] `docs/CHANGELOG.md` dan `docs/route-map.md` (cek struktur) diperbarui.

## Checklist Pengerjaan
- [x] Update `MonitoringDashboardView.tsx` (hapus 2 card + tambah BarChart limit user & pegawai per admin)
- [x] Update `PayrollComponentsPage.tsx` (lock pegawai di Struktur Gaji + hapus input kode saat tambah komponen)
- [x] Update `ApprovalSettingsPage.tsx` (perlebar select `Salah satu / Semua`)
- [x] Update `permissions.data.ts`, `SubmenuCapabilityTree.tsx`, & `PayrollProcessForm.tsx` (izin `SUPERVISOR`)
- [x] Update `CompanyProfilePage.tsx` (`isSearchable` pada 4 select wilayah)
- [x] Update `employees.schema.ts`, `EmployeeDocumentsPage.tsx`, & `ContractsPage.tsx` (auto-lock diri sendiri untuk non-admin + checkbox `allowEmployeeModify` + guard hapus)
- [x] Verifikasi `typecheck` & `build`, update dokumen, commit, & tutup tiket

## Log Progres
- 2026-12-17 11:05 — Implementasi selesai, `vite build` lulus (861ms) & 0 error TS di seluruh file `src/main/` yang diubah, `CHANGELOG.md` diperbarui, `route-map.md` dicek tidak berubah. Tiket ditutup (`done`) sesuai aturan `project.md`.
- 2026-12-17 10:50 — Tiket dibuat dan dibuka (`in-progress`) setelah Gerbang Klarifikasi lolos.

## Hasil
- Tujuan: Penyesuaian UI & perilaku untuk 6 modul (Dashboard, Komponen & Struktur Gaji, Pengaturan Approval, Payroll, Profil Perusahaan, & Dokumen/Kontrak Pegawai).
- Kelas perubahan: fe
- Perubahan: `MonitoringDashboardView.tsx`, `PayrollComponentsPage.tsx`, `payroll.api.ts`, `ApprovalSettingsPage.tsx`, `permissions.data.ts`, `PayrollProcessForm.tsx`, `CompanyProfilePage.tsx`, `employees.schema.ts`, `employees.api.ts`, `EmployeeDocumentsPage.tsx`, `ContractsPage.tsx`.
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file `src/main/` yang diubah; error tersisa hanya pre-existing di `src/test/` & file lain yang tidak disentuh) · `npx.cmd vite build` → sukses dalam 861ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
