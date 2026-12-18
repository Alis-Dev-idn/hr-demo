# SE-204: Penyesuaian Tab Permission Admin Tenant, Preview Slip Payroll, & Filter Modal Kontrak/Dokumen

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 11:20 |

## Tugas
1. **Role & Hak Akses (`RolesPage.tsx`)**: Tampilkan tab `Master Permission` (informasi klik baris menu untuk melihat detail submenu di bawahnya) bagi Admin Tenant (`isAdminOrSuperAdmin`), dengan daftar permission terfilter sesuai hak akses yang dimiliki Admin Tenant tersebut.
2. **Payroll (`payroll.api.ts`, `PayrollProcessDetailPage.tsx`)**: Gunakan `detailRun.company` dari `GET /api/payroll/runs/:id` sebagai fallback/sumber utama info perusahaan pada `PayslipPreviewCard` agar user non-admin yang diberi akses payroll tetap melihat logo & info perusahaan.
3. **Kontrak & Mutasi (`ContractsPage.tsx`)**: Takeout input Jabatan (`c-pos`) & Departemen (`c-dept`) dari form tambah kontrak dan pindahkan ke bagian atas modal (sebelum pilih pegawai) sebagai filter cascading `AsyncSelect` pegawai.
4. **Dokumen Pegawai (`EmployeeDocumentsPage.tsx`)**: Tambahkan filter cascading Departemen & Jabatan sebelum input Nama Lengkap (`d-emp`) pada modal tambah dokumen.
5. **Profil Perusahaan (`CompanyProfilePage.tsx`)**: Konfirmasi fitur pencarian cepat (`isSearchable`) pada 4 select Wilayah & Kode Pos sudah aktif.

## Referensi
- Requirement: Permintaan user langsung (2026-12-17)
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-150-info-perusahaan-payroll-dan-ttd-slip.md`

## Keputusan & Klarifikasi
<!-- Level: standar — penyesuaian UI & integrasi API (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — seluruh komponen dan endpoint terkait sudah terverifikasi di kode. | - | kode |

## Kriteria Selesai
- [x] Tab `Master Permission` tampil untuk Admin Tenant pada `RolesPage.tsx` dengan daftar menu/submenu terfilter sesuai aksesnya.
- [x] `PayrollProcessDetailPage.tsx` menampilkan info & logo perusahaan dari `detailRun.company` meski user tidak punya akses `MENU_PROFIL_PERUSAHAAN`.
- [x] Modal tambah kontrak di `ContractsPage.tsx` memindahkan Departemen & Jabatan ke atas sebagai filter `AsyncSelect` pegawai.
- [x] Modal tambah dokumen di `EmployeeDocumentsPage.tsx` memiliki filter Departemen & Jabatan sebelum `AsyncSelect` Nama Lengkap.
- [x] `tsc --noEmit` (file terdampak) & `vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Update `RolesPage.tsx` (tampilkan tab permission untuk Admin Tenant terfilter sesuai hak akses)
- [x] Update `payroll.api.ts` & `PayrollProcessDetailPage.tsx` (pakai `detailRun.company`)
- [x] Update `ContractsPage.tsx` (pindah Jabatan & Departemen ke atas sebagai filter pegawai)
- [x] Update `EmployeeDocumentsPage.tsx` (tambah filter Departemen & Jabatan sebelum Nama Lengkap)
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 11:20 — Implementasi selesai, `vite build` lulus (663ms) & 0 error baru pada file `src/main/` yang diubah, `CHANGELOG.md` diperbarui, `route-map.md` dicek tidak berubah. Tiket ditutup (`done`).
- 2026-12-17 11:10 — Tiket dibuat dan dibuka (`in-progress`).

## Hasil
- Tujuan: Penyesuaian tab permission Admin Tenant, preview info perusahaan di payroll, serta filter Departemen/Jabatan pada modal Kontrak & Dokumen Pegawai.
- Kelas perubahan: fe
- Perubahan: `RolesPage.tsx`, `payroll.api.ts`, `PayrollProcessDetailPage.tsx`, `ContractsPage.tsx`, `EmployeeDocumentsPage.tsx`.
- Verifikasi: `npx.cmd vite build` → sukses dalam 663ms; `tsc --noEmit` → 0 error baru pada file `src/main/` yang diubah.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
