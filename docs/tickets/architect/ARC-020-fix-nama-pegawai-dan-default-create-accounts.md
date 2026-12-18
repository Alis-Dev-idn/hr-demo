# ARC-020: Perbaikan Tampilan Nama Pegawai Tanpa Akun & Default Pembuatan Akun Import Excel

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 13:38 |

## Keputusan
1. Pada `EmployeesPage.tsx`, hilangkan fallback `'—'` di bawah `fullName` ketika `item.user` dan `item.email` keduanya kosong agar tidak terlihat seperti tanda hubung di akhir nama lengkap.
2. Pada `EmployeeExcelImportModal.tsx`, default `createAccounts` diubah menjadi `true` agar opsi pembuatan akun otomatis (username 2 kata huruf kecil dipisah `.`, atau 3 kata jika bentrok) aktif secara bawaan saat import pegawai.

## Handoff
- `SE-041` (backend/worker verification) & `SE-058` (frontend).
