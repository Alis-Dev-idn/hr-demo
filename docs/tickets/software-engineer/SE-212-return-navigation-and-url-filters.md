# SE-212: Pertahankan Filter URL & Arah Tombol Kembali Antar Halaman List dan Detail

- **ID**: SE-212
- **Peran**: Software Engineer
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan

Saat membuka halaman detail user (`/users/:id`) dari halaman Daftar Pegawai (`/employees/list`) maupun Detail Pegawai (`/employees/:id`), tombol Kembali sebelumnya selalu mengarah ke `/users` (hardcoded) dan filter di halaman list sebelumnya hilang karena hanya disimpan di state lokal.

## Perubahan

- `src/main/lib/navigation.ts`:
  - Helper `buildReturnState`, `getReturnState`, dan `syncUrlSearchParams` untuk meneruskan `returnTo` / `backLabel` / `parentReturnTo` via router state serta menyinkronkan filter & pagination ke query string URL (`useSearchParams`).
- `src/main/pages/employees/EmployeesPage.tsx` & `EmployeeDetailPage.tsx`:
  - Menyinkronkan `search`, `status`, `dept`, `pos`, `page` ke URL query params.
  - Meneruskan `returnTo` saat membuka detail pegawai maupun detail akun user.
- `src/main/pages/users/UsersPage.tsx` & `UserDetailPage.tsx`:
  - Menyinkronkan `search`, `role`, `status`, `page` ke URL query params.
  - Tombol Kembali pada `UserDetailPage` kembali ke `returnTo` (mis. `/employees/list?...` atau `/employees/:id`) dengan label yang sesuai.
- `src/main/pages/payroll/PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, `PayrollProcessDetailPage.tsx`, `PayrollThrBonusPage.tsx`, & `PayrollThrBonusFormPage.tsx`:
  - Menyinkronkan filter ke URL query params dan meneruskan `returnTo` ke halaman detail/form.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered file yang diubah): 0 error baru.
- `npx.cmd vite build`: sukses.
