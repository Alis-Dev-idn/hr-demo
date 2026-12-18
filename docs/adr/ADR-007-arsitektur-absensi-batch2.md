# ADR-007: Arsitektur Modul Absensi Batch 2 (`403`, `404`, `405`)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-012 / [ARC-010](../tickets/architect/ARC-010-arsitektur-absensi-batch2.md) |
| Tanggal | 2026-12-06 |

## Konteks
Melanjutkan [ADR-006](ADR-006-arsitektur-absensi-batch1.md) untuk Batch 2: `405 Kuota Cuti`, `403 Cuti & Izin`, dan `404 Lembur`.

## Keputusan
1. **3 Koleksi Baru** di `hr-backend/src/models/attendance/`:
   - `attendance_leave_quotas` (`LeaveQuotaModel`, unique `{ idUser, year }`)
   - `attendance_leave_requests` (`LeaveRequestModel`, `leaveType: 'annual' | 'sick' | 'excused'`, `status: 'pending' | 'approved' | 'rejected'`)
   - `attendance_overtimes` (`OvertimeModel`, `status: 'pending' | 'approved' | 'rejected'`)
2. **Integrasi Approval Cuti → Kuota & Log Absensi**:
   - Saat pengajuan cuti/izin disetujui (`PATCH /api/attendance/leaves/:id/review` dengan `status: 'approved'`):
     - Jika `leaveType === 'annual'`, cek & tambahkan `usedDays` pada `LeaveQuotaModel` tahun `startDate.slice(0, 4)` (jika kuota sudah diset dan sisa < `totalDays`, tolak dengan `400`).
     - Untuk setiap tanggal dari `startDate` s/d `endDate`, buat/perbarui `AttendanceLogModel` dengan status `'leave'` / `'sick'` / `'excused'` (melewati tanggal yang terdaftar di `AttendanceHolidayModel`).
3. **RBAC & Tenant Scoping**:
   - Non-Admin hanya dapat melihat & mengajukan untuk `idUser === actor.id`, sedangkan `Admin` (tenant `ownerId`) & `SuperAdmin` dapat melihat bawahan, mengatur kuota cuti, serta menyetujui/menolak pengajuan.
