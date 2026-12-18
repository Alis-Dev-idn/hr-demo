# ADR-003: Pelepasan Ikatan `actions` pada Master Permission dan Dukungan User-Level Permission Override

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-005 / [ARC-005](../tickets/architect/ARC-005-arsitektur-rbac-user-override.md) |
| Tanggal | 2026-12-03 |

## Konteks
Sebelumnya, koleksi `user_permissions` (Master) menyimpan field `actions` yang membatasi opsi checkbox pada matriks Role di frontend (`RoleMatrixPanel`), dan user hanya menerima hak akses dari satu `idRole` tanpa kemampuan pengecualian (override) per user. User meminta:
1. Master Permission menjadi katalog Menu & Submenu murni (tanpa mengikat hak akses `actions`).
2. Role bebas mengatur permission (Menu/Submenu) dan hak akses (`CREATE`, `READ`, `UPDATE`, `DELETE`).
3. Tiap User dapat diberi permission & hak akses khusus (User-level override) di luar Role-nya.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| A: Embedded `customPermissions` di `users` + `actions` opsional di `user_permissions` | Backward-compatible (tanpa migrasi destruktif di MongoDB), 1 query saat resolve user, mudah di-rollback | Dokumen `users` sedikit bertambah besar jika override sangat banyak (tetap aman untuk skala katalog menu HR ~40 item) | Rendah — field opsional dengan default `[]` |
| B: Koleksi terpisah `role_permissions` & `user_permissions_override` | Normalisasi relasional penuh | Membutuhkan migrasi data `user_roles` yang sudah ada + join ekstra di setiap request terautentikasi | Sedang — berisiko memutus data seed/role eksisting |

## Keputusan
Memilih **Opsi A**:
1. **`user_permissions` (Master)**: Field `actions` dipertahankan secara opsional (`default: []`) demi kompatibilitas mundur, namun tidak lagi menjadi batas/ikatan bagi Role maupun User override. `SuperAdmin` selalu memperoleh `ALL_CRUD_ACTIONS` (`CREATE`, `READ`, `UPDATE`, `DELETE`) untuk seluruh item di `user_permissions`.
2. **`user_roles`**: Tetap menyimpan `permission: [{ permissionId, name, code, actions }]` di mana `actions` bebas diisi kombinasi apa pun dari `PermissionActionCode`.
3. **`users`**: Menambahkan field opsional `customPermissions: [{ permissionId, name, code, actions }]` (default `[]`).
4. **Aturan Resolusi Efektif (`resolveUserRoleAndPermissions`)**:
   - Ambil izin dasar dari `role.permission` (atau seluruh katalog dengan `ALL_CRUD_ACTIONS` jika `SuperAdmin`).
   - Terapkan `user.customPermissions` sebagai **override per `code`**:
     - Jika `code` ada di `customPermissions` dengan `actions.length > 0`, maka `actions` tersebut menggantikan (override) izin Role untuk `code` tersebut (atau menambah izin baru jika sebelumnya tidak ada di Role).
     - Jika `code` ada di `customPermissions` dengan `actions: []`, maka akses untuk `code` tersebut dicabut khusus untuk user ini.
     - Jika `code` tidak ada di `customPermissions`, maka user mewarisi `actions` dari Role-nya.

## Desain
```mermaid
flowchart LR
  U[User Document] --> R[Role.permission]
  U --> C[User.customPermissions]
  R --> M[Merge per code: customPermissions override Role]
  C --> M
  M --> E[Effective UserPermissionGrant List]
```

## Konsekuensi
- Positif: Tidak ada migrasi destruktif pada MongoDB; data `users`, `user_roles`, dan `user_permissions` lama tetap valid.
- Negatif / utang teknis: Jika di masa depan jumlah menu mencapai ribuan, perlu dipertimbangkan indeks/koleksi terpisah.
- Dampak ke modul / migrasi / rollback: `hr-backend` (`user.model.ts`, `user.schema.ts`, `user.service.ts`, `user-dto.helper.ts`, `permission.sync.ts`, `role.schema.ts`, `role.service.ts`) dan `hr-frontend` (`users`, `roles`). Rollback cukup mengabaikan `customPermissions`.

## Catatan untuk Security & QC
- Titik sensitif: Non-SuperAdmin tetap dilarang mengubah `customPermissions` milik akun `SuperAdmin` atau memberikan akses ke akun sendiri secara tidak sah.
- Validasi: Setiap item `customPermissions` wajib divalidasi `permissionId`/`code` terhadap `UsersPermissionModel` sebelum disimpan (sama seperti `normalizeRolePermissions`).
