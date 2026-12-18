# SE-213: Ubah Tombol Aksi Tabel Slip Gaji Menjadi Ikon Mata

- **ID**: SE-213
- **Peran**: Software Engineer
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P2
- **Induk**: -
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan

Mengubah tombol aksi `"Lihat / Unduh PDF"` pada tabel `PayrollPayslipsPage` menjadi tombol ikon mata (`Eye`) agar ringkas dan konsisten dengan tabel daftar lainnya (`EmployeesPage`, `UsersPage`).

## Perubahan

- `src/main/pages/payroll/PayrollPayslipsPage.tsx`:
  - Menambahkan import `Eye` dari `lucide-react`.
  - Mengubah tombol aksi baris tabel menjadi `Button` `variant="ghost"` berukuran `h-8 w-8 p-0` dengan ikon `<Eye className="h-4 w-4" />`, `title="Lihat / Unduh PDF"`, dan `aria-label`.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered `PayrollPayslipsPage`): 0 error.
- `npx.cmd vite build`: sukses.
