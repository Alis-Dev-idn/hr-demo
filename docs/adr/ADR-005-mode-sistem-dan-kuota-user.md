# ADR-005: Mode Sistem (Standalone vs SaaS) & Pembatasan Kuota User Admin

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-010 / [ARC-008](../tickets/architect/ARC-008-arsitektur-mode-sistem-dan-kuota-user.md) |
| Tanggal | 2026-12-06 |

## Konteks
Aplikasi HR akan didistribusikan dalam dua model bisnis dari satu codebase (`hr-backend` + `hr-frontend`):
1. **Standalone (On-Premise / Beli Putus)**: Tidak ada peran `SuperAdmin`. Hanya ada `Admin` yang memiliki kewenangan penuh setara `SuperAdmin` tanpa pembatasan kuota.
2. **SaaS (Langganan Multi-Tenant)**: Model hierarki `SuperAdmin` → `Admin` tetap berjalan, namun setiap `Admin` memiliki batas kuota user aktif (`userQuota`) yang ditetapkan oleh `SuperAdmin`.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A — `APP_MODE` via `.env` + `userQuota` pada `UsersModel` + active-seat soft cap** | Satu codebase, deploy per-klien cukup ubah `.env`; tidak perlu tabel/collection baru; aman saat downgrade paket (tidak memutus akun eksisting). | Mengubah mode dari `standalone` ke `saas` di instance yang sudah berjalan butuh seed akun `SuperAdmin` manual. | Rendah — validasi `env.ts` fail-fast saat startup. |
| **B — Mode disimpan di DB (`system_settings`)** | Bisa diubah lewat UI runtime. | Berisiko jika Admin mengubah mode sendiri; kompleksitas ekstra di auth/seed sebelum DB siap. | Sedang — potensi salah konfigurasi di produksi. |

## Keputusan
Memilih **Opsi A**:
1. **`APP_MODE=standalone | saas` (default `saas`)** di `hr-backend/src/config/env.ts`, diekspos ke FE melalui payload `GET /api/users/me` (`user.systemMode`).
2. **Ekuivalensi `Admin` di mode `standalone`**:
   - `seedInitialAdmin()` tidak membuat role `SuperAdmin` pada mode `standalone`, menyinkronkan seluruh permission ke role `Admin`, dan `SEED_ADMIN_*` membuat user ber-role `Admin`.
   - `enforceAuthGuard()` (`auth-guard.ts`), `isActorSuperAdmin()` (`rbac.helper.ts`), dan `isSuperAdmin()` (`hr-frontend/src/lib/rbac.ts`) memperlakukan `Admin` setara `SuperAdmin` saat `systemMode === 'standalone'`.
   - Role `SuperAdmin` disembunyikan dari daftar role di mode `standalone`.
3. **Kuota User Aktif di mode `saas`**:
   - Field `userQuota: number | null` (default `null` = unlimited) pada `UsersModel`.
   - Kuota dihitung dari jumlah user aktif (`isActive: true`) dengan `createdBy === admin.idUser`.
   - Penegakan dilakukan di `UserService.createUser` dan `UserService.updateUser` (saat mengaktifkan kembali user dari `isActive: false` → `true`) dengan `403 FORBIDDEN`.
   - Penurunan `userQuota` di bawah jumlah aktif saat ini diizinkan (*soft cap*).

## Desain
```mermaid
flowchart LR
  ENV[".env: APP_MODE=standalone|saas"] --> BE_AUTH["AuthGuard & rbac.helper"]
  ENV --> ME["GET /api/users/me -> systemMode + quotaInfo"]
  ME --> FE_RBAC["FE rbac.ts: isSuperAdmin() & isActualSuperAdmin()"]
  FE_RBAC --> UI["UI-010: QuotaMeter & Pengaturan Kuota (saas only)"]
```

## Konsekuensi
- **Positif**: Perubahan terisolasi pada konfigurasi env, helper RBAC, dan `UserService`/`UsersModel`; kompatibel mundur untuk data existing (`userQuota` default `null`).
- **Negatif / utang teknis**: Di masa depan jika SaaS membutuhkan *plan/tier* atau masa berlaku langganan (`expiresAt`), perlu penambahan field pada `UsersModel` atau pemisahan entitas `Tenant`.
- **Dampak migrasi / rollback**: Penambahan field opsional `userQuota` tidak memerlukan migrasi destruktif; rollback cukup mengembalikan kode tanpa menghapus dokumen user.

## Catatan untuk Security & QC
- **Titik sensitif**: Pastikan `userQuota` hanya dapat diubah oleh `SuperAdmin` pada mode `saas` (non-SuperAdmin yang mengirim `userQuota` di `POST/PATCH /users` harus ditolak `403 FORBIDDEN`).
- **Skenario kritis**:
  1. Mode `standalone`: `Admin` dapat mengakses seluruh menu/API termasuk role & permission, dan UI kuota tidak muncul.
  2. Mode `saas`: `Admin` dengan `userQuota = 2` gagal membuat user ke-3 aktif (`403`), berhasil setelah 1 user dinonaktifkan (`isActive: false`), dan gagal mengaktifkan kembali jika kuota penuh.
