# API Spec — HR Frontend (Referensi Kontrak `hr-backend`)

> Dokumen ini merangkum kontrak REST API `hr-backend` (`/api/*`) yang dikonsumsi oleh `hr-frontend`.

## Daftar Endpoint
| Method | Path | Deskripsi Singkat | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Autentikasi user (cookie + Bearer) | Tidak |
| POST | `/api/auth/refresh` | Refresh access token | Cookie |
| POST | `/api/auth/logout` | Logout & hapus cookie | Ya |
| POST | `/api/auth/forgot-password` | Permintaan reset kata sandi | Tidak |
| GET | `/api/users/me` | Profil user login saat ini | Ya (Authenticated) |
| PATCH | `/api/users/me` | Update username, email, atau password sendiri | Ya (Authenticated) |
| DELETE | `/api/users/me` | Nonaktifkan akun sendiri | Ya (Authenticated) |
| GET | `/api/users` | Daftar user dengan pagination, filter, & scoping (`topLevel`, `createdBy`) | Ya (Admin + `201:READ`) |
| GET | `/api/users/:id` | Detail user berdasarkan ID (terproteksi ownership untuk non-SuperAdmin) | Ya (Admin + `201:READ`) |
| POST | `/api/users` | Tambah user baru | Ya (Admin + `201:CREATE`) |
| PATCH | `/api/users/:id` | Update user (role, profil, password, status) | Ya (Admin + `201:UPDATE`) |
| DELETE | `/api/users/:id` | Nonaktifkan user (`isActive = false`) | Ya (Admin + `201:DELETE`) |
| GET | `/api/role` | Daftar seluruh role & permissions-nya | Ya (Admin + `201:READ`) |
| POST | `/api/role` | Buat role baru | Ya (Admin + `201:CREATE`) |
| PATCH | `/api/role/:id` | Update nama / daftar permission role | Ya (Admin + `201:UPDATE`) |
| DELETE | `/api/role/:id` | Hapus role (jika tidak dipakai user aktif) | Ya (Admin + `201:DELETE`) |
| GET | `/api/role/permission` | Daftar master permission sistem | Ya (Admin + `201:READ`) |
| POST | `/api/role/permission` | Tambah item master permission | Ya (Admin + `201:CREATE`) |
| PATCH | `/api/role/permission/:id` | Update item master permission | Ya (Admin + `201:UPDATE`) |
| DELETE | `/api/role/permission/:id` | Hapus master permission (+ pull dari role) | Ya (Admin + `201:DELETE`) |
| GET | `/api/attendance/today` | Status absensi & shift hari ini milik user login | Ya (`401:READ`) |
| POST | `/api/attendance/clock-in` | Clock-in harian user login | Ya (`401:CREATE`) |
| POST | `/api/attendance/clock-out` | Clock-out harian user login | Ya (`401:CREATE`) |
| GET | `/api/attendance/logs` | Daftar log absensi (scoped per peran/tenant) | Ya (`401:READ`) |
| POST | `/api/attendance/logs` | Catat log absensi manual oleh Admin | Ya (`401:CREATE`) |
| PATCH | `/api/attendance/logs/:id` | Koreksi log absensi oleh Admin | Ya (`401:UPDATE`) |
| DELETE | `/api/attendance/logs/:id` | Hapus log absensi oleh Admin | Ya (`401:DELETE`) |
| GET | `/api/attendance/shifts` | Daftar master shift kerja | Ya (`402:READ`) |
| POST | `/api/attendance/shifts` | Buat shift kerja baru | Ya (`402:CREATE`) |
| PATCH | `/api/attendance/shifts/:id` | Update shift kerja | Ya (`402:UPDATE`) |
| DELETE | `/api/attendance/shifts/:id` | Hapus shift kerja | Ya (`402:DELETE`) |
| GET | `/api/attendance/shift-assignments` | Daftar penugasan shift ke user | Ya (`402:READ`) |
| POST | `/api/attendance/shift-assignments` | Tetapkan/ubah shift untuk user | Ya (`402:UPDATE`) |
| GET | `/api/attendance/holidays` | Daftar hari libur (filter tahun & jenis) | Ya (`406:READ`) |
| POST | `/api/attendance/holidays` | Tambah hari libur baru | Ya (`406:CREATE`) |
| PATCH | `/api/attendance/holidays/:id` | Update hari libur | Ya (`406:UPDATE`) |
| DELETE | `/api/attendance/holidays/:id` | Hapus hari libur | Ya (`406:DELETE`) |
| GET | `/api/attendance/leave-quotas` | Daftar kuota cuti per tahun | Ya (`405:READ` / `403:READ`) |
| POST | `/api/attendance/leave-quotas` | Tetapkan/ubah kuota cuti user per tahun | Ya (`405:CREATE`/`UPDATE`) |
| GET | `/api/attendance/leaves` | Daftar pengajuan cuti & izin | Ya (`403:READ`) |
| POST | `/api/attendance/leaves` | Ajukan cuti atau izin baru | Ya (`403:CREATE`) |
| PATCH | `/api/attendance/leaves/:id/review` | Setujui / tolak pengajuan cuti/izin | Ya (`403:UPDATE`) |
| DELETE | `/api/attendance/leaves/:id` | Batalkan/hapus pengajuan pending | Ya (`403:DELETE`) |
| GET | `/api/attendance/overtimes` | Daftar pengajuan lembur | Ya (`404:READ`) |
| POST | `/api/attendance/overtimes` | Ajukan lembur baru | Ya (`404:CREATE`) |
| PATCH | `/api/attendance/overtimes/:id/review` | Setujui / tolak pengajuan lembur | Ya (`404:UPDATE`) |
| DELETE | `/api/attendance/overtimes/:id` | Batalkan/hapus pengajuan lembur pending | Ya (`404:DELETE`) |
| GET/PUT | `/api/settings/company` | Profil perusahaan tenant (`501`) | Ya (`501:READ`/`UPDATE`) |
| GET/PUT | `/api/settings/rules` | Aturan sistem HR tenant (`502`) | Ya (`502:READ`/`UPDATE`) |
| GET/POST/PATCH/DELETE | `/api/settings/departments` | CRUD master departemen (`503`) | Ya (`503:*`) |
| GET/POST/PATCH/DELETE | `/api/settings/positions` | CRUD master jabatan (`503`) | Ya (`503:*`) |
| GET/POST/PATCH/DELETE | `/api/settings/locations` | CRUD master lokasi kerja (`503`) | Ya (`503:*`) |
| GET/POST/PATCH/DELETE | `/api/employees` | CRUD data pegawai (`101`) | Ya (`101:*`) |
| GET | `/api/employees/org-chart` | Data struktur organisasi (`102`) | Ya (`102:READ`) |
| GET/POST/DELETE | `/api/employees/contracts` | Riwayat kontrak & mutasi (`103`) | Ya (`103:*`) |
| GET/POST/DELETE | `/api/employees/documents` | Metadata dokumen pegawai (`104`) | Ya (`104:*`) |
| GET/POST/PATCH/DELETE | `/api/employees/onboarding` | Proses onboarding & offboarding (`105`) | Ya (`105:*`) |
| GET | `/api/reports/attendance` | Rekap laporan absensi per periode (`802`) | Ya (`802:READ`) |
| GET | `/api/reports/dashboard` | Ringkasan terpadu lintas modul untuk Dashboard | Ya (Authenticated) |
| GET | `/api/reports/attendance-trends` | Seri data perbandingan absensi (`daily`/`weekly`/`monthly`/`yearly`) | Ya (Authenticated) |

---

## Format Standar Respons
- **Sukses**: `{ "success": true, "data": <T> }`
- **Error**: `{ "success": false, "error": { "code": "<CODE>", "message": "<PESAN>" } }`

---

## Detail Endpoint Users (`/api/users`)

### GET /api/users/me
**Deskripsi**: Mengambil profil user yang sedang login beserta `roles`, `permissions`, `systemMode` (`"standalone" | "saas"`), dan `quotaInfo` (khusus `Admin` pada mode `saas`, `null` selain itu).
**Response 200**: `{ success: true, data: { ok: true, user: UserProfile } }`.
`quotaInfo`: `{ limit: number | null, used: number, remaining: number | null, isExceeded: boolean }`.

### PATCH /api/users/me
**Body**: `{ username?: string, email?: string, currentPassword?: string, newPassword?: string }` (jika `newPassword` diisi, `currentPassword` wajib).
**Response 200**: `{ success: true, data: UserDto }`.

### DELETE /api/users/me
**Response 200**: `{ success: true, data: { ok: true, idUser: string, isActive: false, message: string } }`.

### GET /api/users
**Query Params**: `page` (default 1), `limit` (default 20, max 100), `search?` (username/email), `isActive?` (`"true" | "false"`), `idRole?` (ObjectId), `createdBy?` (ObjectId, khusus SuperAdmin untuk daftar bawahan), `topLevel?` (`"true" | "false"`, khusus SuperAdmin untuk mengecualikan bawahan Admin agar tidak bercampur).
**Scoping**: Jika actor bukan `SuperAdmin`, backend otomatis memaksa filter `createdBy = actor.id` (hanya melihat akun yang dibuatnya sendiri).
**Response 200**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "idUser": "665...",
        "idRole": { "id": "664...", "name": "Admin", "permission": [] },
        "username": "admin",
        "email": "admin@upajiwa.id",
        "isActive": true,
        "subordinatesCount": 3,
        "createdBy": { "idUser": "663...", "username": "superadmin" },
        "createdAt": 1733200000000,
        "updatedAt": 1733200000000
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
}
```

### GET /api/users/:id
**Deskripsi**: Mengambil detail satu user (`UserDto` termasuk `subordinatesCount` & `createdBy`).
**Scoping**: Non-SuperAdmin hanya dapat mengakses user yang `createdBy === actor.id` (`403 FORBIDDEN` jika bukan miliknya).
**Response 200**: `{ success: true, data: UserDto }`.

### POST /api/users
**Body**: `{ username: string, password: string, email?: string, idRole: string, userQuota?: number | null }` (`userQuota` hanya untuk `SuperAdmin` saat membuat `Admin` di mode `saas`; `null` = unlimited).
**Response 201**: `{ success: true, data: UserDto }`
**Error**: `409 CONFLICT` (username/email duplikat), `403 FORBIDDEN` (non-SuperAdmin membuat akun `SuperAdmin`/`Admin`, mengirim `userQuota`, atau kuota user aktif `Admin` sudah penuh).

### PATCH /api/users/:id
**Body**: `{ username?: string, email?: string, password?: string, idRole?: string, isActive?: boolean, userQuota?: number | null, customPermissions?: RolePermissionItemInput[] }`
**Response 200**: `{ success: true, data: UserDto }` (menyertakan `customPermissions?: RolePermissionItem[]`, `userQuota?: number | null`, dan `quotaInfo?: UserQuotaInfo | null`).
**Error**: `403 FORBIDDEN` (non-SuperAdmin mengubah akun bukan buatannya, mengubah role dirinya sendiri, menetapkan role `SuperAdmin`/`Admin`, mengubah `userQuota`, atau mengaktifkan user saat kuota aktif sudah penuh).

### DELETE /api/users/:id
**Response 200**: `{ success: true, data: { ok: true, idUser: string, isActive: false, message: string } }`
**Error**: `403 FORBIDDEN` (menonaktifkan akun sendiri, akun bukan buatannya bagi non-SuperAdmin, atau SuperAdmin oleh non-SuperAdmin).

---

## Detail Endpoint Role & Permission (`/api/role`)

### GET /api/role
**Scoping**: Non-SuperAdmin tidak melihat role `SuperAdmin`, `Admin`, maupun role miliknya sendiri.
**Response 200**: `{ success: true, data: RoleDto[] }` dengan `RoleDto = { id, name, permission: RolePermissionItem[], createdAt?, updatedAt? }`.

### POST /api/role
**Body**: `{ name: string, permission: { permissionId?: string, code?: number, name?: string, actions: ('CREATE'|'READ'|'UPDATE'|'DELETE')[] }[] }`
**Scoping**: Non-SuperAdmin hanya dapat memberikan menu/submenu dan aksi CRUD yang merupakan subset dari `actor.permissions`, serta tidak boleh membuat role `SuperAdmin`/`Admin`.
**Response 201**: `{ success: true, data: RoleDto }`.

### PATCH /api/role/:id
**Body**: `{ name?: string, permission?: RolePermissionItemInput[] }`
**Response 200**: `{ success: true, data: RoleDto }`.
**Error**: `403 FORBIDDEN` (mengubah nama/isi `SuperAdmin`/`Admin`/role sendiri, atau memberikan menu/aksi di luar hak akses actor).

### DELETE /api/role/:id
**Response 200**: `{ success: true, data: { ok: true, id: string, message: string } }`.
**Error**: `403 FORBIDDEN` (role sistem / role sendiri), `409 ROLE_IN_USE` (masih digunakan user aktif).

### GET /api/role/permission
**Scoping**: Non-SuperAdmin hanya menerima master permission yang `code` & `actions`-nya dimiliki oleh actor.
**Response 200**: `{ success: true, data: PermissionDto[] }` dengan `PermissionDto = { id, name, code, type: 'menu'|'submenu', parentCode?, actions: PermissionActionCode[] }`.

### POST /api/role/permission
**Body**: `{ name: string, code: number, type: 'menu'|'submenu', parentCode?: number, actions?: PermissionActionCode[] }` (`actions` opsional, default `[]` karena hak akses diatur di Role/User).
**Response 201**: `{ success: true, data: PermissionDto }`.

### PATCH /api/role/permission/:id
**Body**: `{ name?: string, type?: 'menu'|'submenu', parentCode?: number | null, actions?: PermissionActionCode[] }`
**Response 200**: `{ success: true, data: PermissionDto }`.

### DELETE /api/role/permission/:id
**Response 200**: `{ success: true, data: { ok: true, id: string, message: string } }`.

---

## Detail Endpoint Employees (`/api/employees`)

### POST /api/employees
**Body**: `{ employeeNumber: string, fullName: string, email?: string, phone?: string, departmentId?: string | null, positionId?: string | null, locationId?: string | null, managerId?: string | null, joinDate: string, employmentStatus?: 'permanent'|'contract'|'intern'|'inactive', idUser?: string | null, createAccount?: { username: string, password: string, idRole?: string } }`
**Aturan**:
- `idUser` dan `createAccount` bersifat mutually exclusive (`400` jika keduanya diisi bersamaan).
- Jika `createAccount` dikirim: role default adalah `User` bila `idRole` tidak diisi; melewati validasi `assertRoleAssignableByActor`, cek `userQuota` + `employeeQuota` (SaaS), dan compensating delete user bila insert pegawai gagal.
**Response 201**: `{ success: true, data: EmployeeDto }` (sudah memuat `idUser` dan `user: { idUser, username }`).

### PATCH /api/employees/:id
**Body**: partial dari field pegawai (`idUser` opsional, `locationIds?: string[]` opsional untuk multi-lokasi kerja).
**Aturan**: Jika `employmentStatus` diubah menjadi `'inactive'` dan pegawai memiliki `idUser` (selain akun aktor sendiri), akun user terkait otomatis diset `isActive = false`.
**Response 200**: `{ success: true, data: EmployeeDto }`.

---

## Detail Endpoint Lokasi, Geofence, & WFA/WFH (`ADR-011`)

### POST/PATCH `/api/settings/locations`
**Body**: `{ code, name, address?, latitude?: number | null, longitude?: number | null, radiusMeters?: number, isActive? }` (default `radiusMeters: 100`).

### POST `/api/attendance/clock-in` & `/api/attendance/clock-out`
**Body**: `{ workMode?: 'wfo'|'wfa'|'wfh', latitude?: number, longitude?: number, location?: string, notes?: string }`.
**Aturan**: Mode `wfo` memvalidasi jarak Haversine terhadap `radiusMeters` lokasi kerja pegawai/tenant jika koordinat lokasi tersedia; mode `wfa`/`wfh` wajib memiliki pengajuan WFA/WFH `approved` untuk hari ini.

### GET/POST `/api/attendance/wfa`, PATCH `/api/attendance/wfa/:id/review`, DELETE `/api/attendance/wfa/:id`
**Deskripsi**: Pengajuan & approval WFA/WFH dengan titik lokasi peta (`type: 'wfa'|'wfh'`, `date`, `locationName`, `latitude`, `longitude`, `reason`). Permission: `401:READ/CREATE/UPDATE/DELETE`.
