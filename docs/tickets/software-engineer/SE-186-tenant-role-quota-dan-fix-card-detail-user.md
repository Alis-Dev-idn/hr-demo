# [SE-186] Kuota & Kontrol Modul untuk Semua Role Tenant Buatan SuperAdmin & Fix Desain Card Detail User

- **Status:** `done`
- **Role:** Software Engineer
- **Dibuat:** 2026-12-16
- **Scope:** `hr-frontend` (`UserFormModal.tsx`, `UserDetailPage.tsx`)

## Ringkasan Tugas
1. Memperbarui `UserFormModal.tsx` agar konfigurasi kuota (`userQuota`, `employeeQuota`) tampil untuk semua role non-`SuperAdmin` saat `SuperAdmin` membuat/mengedit akun tenant pada mode SaaS.
2. Memperbarui `UserDetailPage.tsx` agar kartu Kuota & **Kontrol Modul & Fitur (Tenant Admin)** tampil untuk semua akun tenant root (termasuk role non-`Admin` buatan `SuperAdmin`).
3. Memperbaiki padding `Card` **Kontrol Modul & Fitur (Tenant Admin)** pada `UserDetailPage.tsx` yang sebelumnya menempel ke tepi kartu (`padding="none"` default).
