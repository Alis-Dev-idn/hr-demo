# SE-153: Fix Logo Slip Gaji di Sisi Pegawai/Mobile & Halaman Baru Buat THR/Bonus (`Bonus` | `Tahunan`)

- **Peran**: SE
- **Jenis**: bug & feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-108 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
1. Memperbaiki logo perusahaan yang tidak tampil di Slip Gaji / Preview Slip pada sisi pegawai (karena `GET /settings/company` ditolak 403 bagi non-admin) dengan menggunakan `company` dari respons `listPayslipsApi`, serta memperbaiki layout header `PayslipPreviewCard` di mobile.
2. Memindahkan pembuatan THR / Bonus ke halaman baru (`/payroll/thr-bonus/new` — `PayrollThrBonusFormPage`) dengan pilihan mode **`Bonus`** (input nominal `Rp` atau persentase `%` dari gaji pokok per pegawai) dan **`Tahunan (THR)`** (hitungan proporsional masa kerja dengan opsi **Pilih Pegawai (Check Select)** atau **Seluruh Pegawai**).

## Kriteria Penerimaan
- Pegawai biasa melihat logo dan nama perusahaan pada preview slip gaji di `PayrollPayslipsPage` (desktop & mobile).
- Tombol buat di `PayrollThrBonusPage` mengarah ke halaman baru `/payroll/thr-bonus/new`.
- `PayrollThrBonusFormPage` mendukung mode `Bonus` (nominal `Rp` atau `%` dari gaji pokok) dan mode `Tahunan` (`Seluruh Pegawai` atau `Pilih Pegawai` dengan checkbox search + filter departemen).
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi/dibuat:
  - `src/main/features/payroll/payroll.schema.ts`
  - `src/main/features/payroll/payroll.api.ts`
  - `src/main/components/organisms/PayslipPreviewCard.tsx`
  - `src/main/pages/payroll/PayrollPayslipsPage.tsx`
  - `src/main/pages/payroll/PayrollThrBonusFormPage.tsx` (baru)
  - `src/main/pages/payroll/PayrollThrBonusPage.tsx`
  - `src/main/App.tsx`
