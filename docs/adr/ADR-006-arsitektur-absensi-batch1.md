# ADR-006: Arsitektur Modul Absensi Batch 1 (`401`, `402`, `406`)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-011 / [ARC-009](../tickets/architect/ARC-009-arsitektur-absensi-batch1.md) |
| Tanggal | 2026-12-06 |

## Konteks
Menambahkan modul Absensi Batch 1 yang mencakup `402 Shift & Jadwal`, `406 Kalender Libur`, dan `401 Log Absensi` pada `hr-backend` (Fastify + Mongoose) dan `hr-frontend` (React + Vite + TypeScript), yang mendukung mode `standalone` (global) dan `saas` (isolasi tenant per `Admin`).

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A — 1 Modul Terpadu `/api/attendance/*` dengan 4 Koleksi + Tenant `ownerId`** | Satu router terpusat; perhitungan keterlambatan & libur langsung sinkron dalam satu service; isolasi tenant mengikuti `createdBy` Admin yang sudah ada. | File service perlu dipecah rapi per sub-domain agar tidak terlalu panjang. | Rendah — kompatibel dengan struktur `modules/<domain>/`. |
| **B — 3 Modul Terpisah (`/shifts`, `/holidays`, `/attendance`)** | File sangat kecil per modul. | Banyak cross-module import untuk kalkulasi shift & libur saat clock-in. | Rendah. |

## Keputusan
Memilih **Opsi A**:
1. **4 Koleksi MongoDB** di `src/models/attendance/`:
   - `attendance_shifts` (`ShiftModel`)
   - `attendance_shift_assignments` (`ShiftAssignmentModel`)
   - `attendance_holidays` (`HolidayModel`)
   - `attendance_logs` (`AttendanceLogModel`, unique index `{ idUser, date }`)
2. **Isolasi Tenant (`ownerId`)**:
   - Mode `standalone` / `SuperAdmin`: `ownerId = null` (global).
   - Mode `saas` `Admin`: `ownerId = actor.id`.
   - Bawahan (`Staff`/`User`) pada mode `saas`: mewarisi `ownerId = user.createdBy` untuk membaca Shift & Kalender Libur milik Admin-nya.
3. **Kalkulasi Status Otomatis saat Clock-In / Clock-Out**:
   - Mencari shift aktif user dari `ShiftAssignmentModel` (fallback ke shift `isDefault: true` pada tenant yang sama).
   - Membandingkan waktu clock-in (`HH:mm` zona waktu lokal server) terhadap `shift.startTime + shift.lateToleranceMinutes`: jika lewat → `late` + hitung `lateMinutes`, jika tepat waktu → `present`.
   - Saat clock-out → hitung `workDurationMinutes = Math.max(0, Math.round((clockOutAt - clockInAt) / 60000))`.
4. **RBAC**: Seluruh endpoint memakai `auth: 'authenticated'` dengan `permissions` per submenu (`401`, `402`, `406`) agar role non-Admin yang diberi izin di matriks tetap dapat mengakses sesuai haknya.

## Desain
```mermaid
flowchart LR
  FE["FE: /attendance/{logs,shifts,holidays}"] --> API["BE: /api/attendance/*"]
  API --> SHIFT["Shift & Assignment"]
  API --> HOL["Holiday Calendar"]
  API --> LOG["Attendance Log (unique: idUser+date)"]
  SHIFT --> LOG
  HOL --> LOG
```

## Konsekuensi
- **Positif**: Siap langsung untuk Batch 2 (`403 Cuti & Izin`, `404 Lembur`, `405 Kuota Cuti`) yang tinggal mengacu ke `AttendanceLogModel` & `HolidayModel`.
- **Negatif**: Zona waktu perbandingan jam shift memakai waktu lokal server (`Date`); jika multi-timezone dibutuhkan di masa depan, perlu field `timezone` pada Shift/Tenant.

## Catatan untuk Security & QC
- **Titik sensitif**: Non-Admin (`Staff`/`User`) hanya boleh melihat & melakukan `clock-in`/`clock-out` untuk `idUser === actor.id`; koreksi manual (`POST/PATCH/DELETE /logs`) hanya untuk `Admin`/`SuperAdmin` yang mengelola user tersebut.
- **Skenario kritis**: Cegah double clock-in di tanggal yang sama (`409 CONFLICT`), dan cegah clock-out sebelum clock-in (`400 BAD_REQUEST`).
