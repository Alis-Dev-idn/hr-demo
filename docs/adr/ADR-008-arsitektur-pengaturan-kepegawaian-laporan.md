# ADR-008: Arsitektur Modul Pengaturan (`500`), Kepegawaian (`100`), & Laporan Absensi (`802`)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-013 / [ARC-011](../tickets/architect/ARC-011-arsitektur-kepegawaian-pengaturan-laporan.md) |
| Tanggal | 2026-12-06 |

## Konteks
Menambahkan 3 domain baru pada `hr-backend` dan `hr-frontend` dengan isolasi tenant `ownerId` (`standalone` vs `saas`):
1. **Pengaturan (`500`)**: `/api/settings/*` (`CompanyProfile`, `SystemRule`, `MasterDepartment`, `MasterPosition`, `MasterLocation`).
2. **Kepegawaian (`100`)**: `/api/employees/*` (`Employee`, `EmployeeContract`, `EmployeeDocument`, `EmployeeOnboarding`).
3. **Laporan Absensi (`802`)**: `/api/reports/attendance` (agregasi dari `AttendanceLogModel` + `EmployeeModel`/`UsersModel`).

## Keputusan
1. **Isolasi Tenant (`ownerId`)**: Seluruh koleksi Pengaturan & Kepegawaian memakai `ownerId: string | null` (`null` pada `standalone`/`SuperAdmin`, `actor.id` pada `Admin` `saas`, dan bawahan mewarisi `createdBy` Admin).
2. **Relasi `Employee` ↔ `Users`**: Field `idUser` pada `EmployeeModel` bersifat opsional (`nullable`) agar data pegawai tetap bisa dicatat meski belum punya akun login, dan dapat dihubungkan kapan saja.
3. **Laporan Absensi (`802`)**: Agregasi server-side per rentang tanggal (`startDate`–`endDate`) menghasilkan `summary` global dan `rows` rekap per user (`present`, `late`, `excused`, `sick`, `leave`, `absent`, `totalLateMinutes`, `totalWorkMinutes`), serta export CSV di sisi client.
