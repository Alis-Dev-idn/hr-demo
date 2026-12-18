# ARC-015: Arsitektur Sinkronisasi Jabatan-Role, Guard Absensi Pegawai, Performa Pegawai, & Laporan Departemen

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-018 |
| Dari | Designer (DES-018) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 10:02 |

## Tugas
Merancang kontrak API, skema database, dan arsitektur teknis lintas `hr-backend` & `hr-frontend` sesuai [UI-018](../../design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md):
1. Skema `MasterPosition.defaultRoleId` + populate `defaultRole` & sinkronisasi Role akun saat buat/edit pegawai (`departmentId` & `positionId` wajib).
2. Endpoint & query filter user yang belum tertaut pegawai (`GET /users` atau `GET /employees` helper) untuk dropdown "Pilih User Tersedia".
3. Endpoint detail & performa individu pegawai (`GET /employees/:id`, `GET /employees/:id/performance`).
4. Guard absensi pada `clockIn`, `clockOut`, pengajuan cuti (`createLeaveRequest`), lembur (`createOvertime`), WFA (`createWfaRequest`), serta field `canAttend` / `attendanceBlockReason` pada `GET /attendance/today`.
5. Pembaruan `GET /reports/attendance` dengan filter `departmentId`, metadata `department` pada `rows`, dan agregasi `departmentStats` (`topDiligent`, `leastDiligent`, `allDepartments`) untuk Pie Chart.

## Referensi
- Desain: [UI-018](../../design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md)
- Induk: [DES-018](../desain/DES-018-perbaikan-shell-pegawai-jabatan-laporan.md)

## Keputusan & Klarifikasi
Mengikuti keputusan user pada `DES-018` (`## Keputusan & Klarifikasi`).

## Kriteria Selesai
- [x] Kontrak API & skema DB lengkap untuk `hr-backend` & `hr-frontend` terdokumentasi di `docs/adr/ADR-006-sinkronisasi-jabatan-guard-absensi-laporan-departemen.md`.
- [x] Tiket implementasi SE (`SE-036` di `hr-frontend`, `SE-027` di `hr-backend`) dibuat berstatus `open`/`in-progress`.

## Checklist Pengerjaan
- [x] Audit skema & endpoint backend terkait (`settings`, `employee`, `attendance`, `leave`, `overtime`, `report`, `user`)
- [x] Tetapkan spesifikasi teknis & kontrak API (`ADR-006`)
- [x] Buat tiket SE (`SE-036` & `SE-027`) dan tutup `ARC-015`

## Log Progres
- 2026-12-08 10:03 — `ADR-006` selesai; handoff ke `SE-027` (BE) & `SE-036` (FE).
- 2026-12-08 10:02 — Tiket `ARC-015` dimulai (`in-progress`) dari `DES-018`.

## Hasil
- Ringkasan: Desain arsitektur, skema DB (`MasterPosition.defaultRoleId`), kontrak API performa pegawai, guard absensi, & agregasi laporan departemen selesai di `ADR-006`.
- Artefak: `hr-backend/docs/adr/ADR-006-sinkronisasi-jabatan-guard-absensi-laporan-departemen.md`
- Verifikasi: n/a — dokumen arsitektur.
- Handoff: SE-027 (hr-backend), SE-036 (hr-frontend)
